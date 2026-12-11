"use client";

import { useMemo, useState } from "react";
import {
    AlertTriangle,
    Award,
    Bell,
    Calendar,
    CheckCircle2,
    Clock,
    DollarSign,
    LayoutDashboard,
    RefreshCw,
    ShieldAlert,
    User,
    Users,
    Video,
} from "lucide-react";
import {
    ACADEMY_COURSES,
    CLASS_TIME_SLOTS,
    TEACHING_LANGUAGES,
} from "@/lib/constants/academy";
import { fetchWithTimeout } from "@/lib/http/fetchWithTimeout";
import { formatAbbreviatedDate } from "@/lib/utils/formatDate";
import { getClassJoinHref } from "@/lib/utils/classJoinLink";
import { StatusChip } from "@/components/admin/StatusChip";
import type { DashboardPayload } from "@/components/dashboard/UserDashboardClient";

type TutorTab = "overview" | "classes" | "salary" | "leaves" | "profile";

export function TutorPortal({
    data,
    activeTab,
    setActiveTab,
    onRefresh,
}: {
    data: DashboardPayload;
    activeTab: TutorTab;
    setActiveTab: (tab: TutorTab) => void;
    onRefresh: () => Promise<void>;
}) {
    const [feedback, setFeedback] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    // Attendance modal/row state
    const [attendanceTarget, setAttendanceTarget] = useState<number | null>(null);
    const [attendanceStatus, setAttendanceStatus] = useState<"Completed" | "Student Absent" | "Tutor Absent">("Completed");
    const [lessonNotes, setLessonNotes] = useState("");
    const [progressPercent, setProgressPercent] = useState(25);

    // Leave request state
    const [leaveDate, setLeaveDate] = useState(() => {
        const d = new Date();
        d.setDate(d.getDate() + 1);
        return formatAbbreviatedDate(d);
    });
    const [leaveSlot, setLeaveSlot] = useState("");
    const [leaveReason, setLeaveReason] = useState("");

    // Dispute form state
    const [disputeType, setDisputeType] = useState<"Attendance" | "Salary Deduction" | "Hours Calculation">("Salary Deduction");
    const [disputeRef, setDisputeRef] = useState("");
    const [disputeReason, setDisputeReason] = useState("");

    // Tutor Profile & Availability state
    const [profileForm, setProfileForm] = useState({
        name: data.tutorProfile?.name ?? data.user.name,
        country: data.tutorProfile?.country ?? "Global",
        phoneNumber: data.tutorProfile?.phoneNumber ?? "",
        qualifications: data.tutorProfile?.qualifications ?? "",
        certificateTitle: data.tutorProfile?.certificateTitle ?? "",
        experienceYears: data.tutorProfile?.experienceYears ?? 4,
        bio: data.tutorProfile?.bio ?? "",
        isAvailable: data.tutorProfile?.isAvailable ?? true,
        subjects: data.tutorProfile?.subjects ?? ["Noorani Qaida", "Tajweed"],
        languages: data.tutorProfile?.languages ?? ["English", "Arabic"],
        availabilitySlots: data.tutorProfile?.availabilitySlots ?? [...CLASS_TIME_SLOTS],
    });

    const upcomingDateChoices = useMemo(() => {
        return Array.from({ length: 14 }, (_, idx) => {
            const d = new Date();
            d.setDate(d.getDate() + idx);
            return formatAbbreviatedDate(d);
        });
    }, []);

    const handleMarkAttendance = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!attendanceTarget) return;
        setBusy(true);
        setError(null);
        setFeedback(null);
        try {
            const res = await fetchWithTimeout(`/api/bookings/${attendanceTarget}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    action: "attendance",
                    status: attendanceStatus,
                    lessonNotes,
                    progressPercent,
                }),
            });
            const json = await res.json().catch(() => null);
            if (!res.ok) {
                setError(json?.error ?? "Unable to mark attendance.");
                return;
            }
            setFeedback(
                `Class marked ${attendanceStatus}.${attendanceStatus === "Completed" ? " Verified teaching hours & salary updated automatically." : ""}`
            );
            setAttendanceTarget(null);
            setLessonNotes("");
            await onRefresh();
        } catch {
            setError("Request timed out while updating attendance.");
        } finally {
            setBusy(false);
        }
    };

    const handleTriggerReplacement = async (bookingId: number) => {
        setBusy(true);
        setError(null);
        setFeedback(null);
        try {
            const res = await fetchWithTimeout(`/api/bookings/${bookingId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    action: "replace",
                    reason: "Tutor reported unavailability for this slot",
                }),
            });
            const json = await res.json().catch(() => null);
            if (!res.ok) {
                setError(json?.error ?? "Unable to trigger replacement.");
                return;
            }
            setFeedback(
                json.outcome === "Replaced"
                    ? `Smart Replacement succeeded! Class reassigned to ${json.replacementTutor?.name}. Student credits preserved.`
                    : "No matching tutor available in this slot. Student notified to reschedule (credits preserved)."
            );
            await onRefresh();
        } catch {
            setError("Failed to trigger smart replacement.");
        } finally {
            setBusy(false);
        }
    };

    const handleSubmitLeave = async (e: React.FormEvent) => {
        e.preventDefault();
        setBusy(true);
        setError(null);
        setFeedback(null);
        try {
            const res = await fetchWithTimeout("/api/tutors/leaves", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    date: leaveDate,
                    timeSlot: leaveSlot || undefined,
                    reason: leaveReason,
                }),
            });
            const json = await res.json().catch(() => null);
            if (!res.ok) {
                setError(json?.error ?? "Failed to submit leave request.");
                return;
            }
            setLeaveReason("");
            setFeedback(
                `Leave recorded for ${leaveDate}. ${json.replacements?.length ?? 0} affected class(es) processed through Smart Replacement.`
            );
            await onRefresh();
        } catch {
            setError("Request timed out while submitting leave.");
        } finally {
            setBusy(false);
        }
    };

    const handleSubmitDispute = async (e: React.FormEvent) => {
        e.preventDefault();
        setBusy(true);
        setError(null);
        setFeedback(null);
        try {
            const res = await fetchWithTimeout("/api/salaries/disputes", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    disputeType,
                    referenceId: disputeRef || undefined,
                    reason: disputeReason,
                }),
            });
            const json = await res.json().catch(() => null);
            if (!res.ok) {
                setError(json?.error ?? "Failed to submit dispute.");
                return;
            }
            setDisputeReason("");
            setDisputeRef("");
            setFeedback("Your salary/attendance dispute has been submitted to Admin for review.");
            await onRefresh();
        } catch {
            setError("Request timed out while submitting dispute.");
        } finally {
            setBusy(false);
        }
    };

    const handleSaveProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        setBusy(true);
        setError(null);
        setFeedback(null);
        try {
            const res = await fetchWithTimeout("/api/profile", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(profileForm),
            });
            const json = await res.json().catch(() => null);
            if (!res.ok) {
                setError(json?.error ?? "Failed to update tutor profile.");
                return;
            }
            setFeedback("Tutor profile, subjects, languages, and availability saved.");
            await onRefresh();
        } catch {
            setError("Request timed out while saving profile.");
        } finally {
            setBusy(false);
        }
    };

    const toggleArrayField = (key: "subjects" | "languages" | "availabilitySlots", value: string) => {
        setProfileForm((prev) => {
            const current = prev[key];
            const next = current.includes(value)
                ? current.filter((x) => x !== value)
                : [...current, value];
            return { ...prev, [key]: next };
        });
    };

    const metrics = data.salary?.metrics;
    const unreadNotifications = (data.notifications ?? []).filter((n) => !n.isRead).length;

    const tabs: Array<{ id: TutorTab; label: string; icon: React.ReactNode }> = [
        { id: "overview", label: "Overview & Hours", icon: <LayoutDashboard size={16} /> },
        { id: "classes", label: "Students & Attendance", icon: <Calendar size={16} /> },
        { id: "salary", label: "Salary & Disputes", icon: <DollarSign size={16} /> },
        { id: "leaves", label: "Leave & Unavailability", icon: <RefreshCw size={16} /> },
        { id: "profile", label: "Qualifications & Slots", icon: <User size={16} /> },
    ];

    return (
        <div className="space-y-6">
            <div className="bg-card rounded-2xl border border-border p-2 flex gap-1.5 overflow-x-auto shadow-xs">
                {tabs.map((t) => (
                    <button
                        key={t.id}
                        type="button"
                        onClick={() => setActiveTab(t.id)}
                        className={`inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all active:scale-[0.98] cursor-pointer ${
                            activeTab === t.id
                                ? "bg-emerald-600 text-white shadow-sm"
                                : "text-slate-600 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 hover:text-emerald-700 dark:hover:text-emerald-300"
                        }`}
                    >
                        {t.icon}
                        <span>{t.label}</span>
                    </button>
                ))}
            </div>

            {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 dark:bg-rose-950/50 dark:border-rose-800 px-4 py-3 text-sm text-rose-700 dark:text-rose-200">
                    {error}
                </div>
            )}
            {feedback && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 dark:bg-emerald-950/50 dark:border-emerald-800 px-4 py-3 text-sm text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
                    <CheckCircle2 size={16} className="shrink-0" />
                    <span>{feedback}</span>
                </div>
            )}

            {/* TAB 1: OVERVIEW */}
            {activeTab === "overview" && (
                <div className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                        <div className="bg-card rounded-2xl border border-border p-5 shadow-xs qutor-card-hover space-y-2">
                            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                Verification &amp; Status
                            </span>
                            <div className="flex flex-wrap gap-2">
                                <StatusChip status={data.tutorProfile?.status ?? "Pending Approval"} />
                                <StatusChip status={data.tutorProfile?.verificationStatus ?? "Pending"} />
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                                {data.tutorProfile?.serialNumber ?? "Pending"} · Warnings: {data.tutorProfile?.warningCount ?? 0}
                            </p>
                        </div>

                        <div className="bg-card rounded-2xl border border-border p-5 shadow-xs qutor-card-hover space-y-1">
                            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                Teaching Hours (D / W / M)
                            </span>
                            <div className="text-2xl font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">
                                {(metrics?.dailyHours ?? 0).toFixed(1)}h / {(metrics?.weeklyHours ?? 0).toFixed(1)}h / {(metrics?.monthlyHours ?? 0).toFixed(1)}h
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                {metrics?.verifiedCompletedClasses ?? 0} verified completed classes
                            </p>
                        </div>

                        <div className="bg-card rounded-2xl border border-border p-5 shadow-xs qutor-card-hover space-y-1">
                            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                Monthly Net Salary
                            </span>
                            <div className="text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                                ${(metrics?.netMonthlySalary ?? 0).toFixed(2)}
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Rate: {data.tutorProfile?.rateMode === "per_class" ? `$${data.tutorProfile?.perClassRate}/class` : `$${data.tutorProfile?.hourlyRate ?? 15}/hr`} · Deductions: ${(metrics?.totalDeductions ?? 0).toFixed(2)}
                            </p>
                        </div>

                        <div className="bg-card rounded-2xl border border-border p-5 shadow-xs qutor-card-hover space-y-1">
                            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                Assigned Students
                            </span>
                            <div className="text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                                {(data.assignedStudents ?? []).length}
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                {unreadNotifications} unread alert(s)
                            </p>
                        </div>
                    </div>

                    <div className="grid lg:grid-cols-2 gap-6">
                        {/* Assigned Students Summary */}
                        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 space-y-4">
                            <div className="flex justify-between items-center">
                                <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                    <Users size={16} className="text-emerald-600" /> My Assigned Students
                                </h3>
                                <button
                                    type="button"
                                    onClick={() => setActiveTab("classes")}
                                    className="text-xs font-semibold text-emerald-600 hover:underline cursor-pointer"
                                >
                                    Mark Attendance →
                                </button>
                            </div>
                            <div className="space-y-3">
                                {(data.assignedStudents ?? []).length === 0 ? (
                                    <p className="text-xs text-slate-500 py-6 text-center">No assigned students yet.</p>
                                ) : (
                                    (data.assignedStudents ?? []).map((st) => (
                                        <div
                                            key={st.id}
                                            className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3"
                                        >
                                            <div>
                                                <div className="font-bold text-sm text-slate-900 dark:text-white">{st.name}</div>
                                                <div className="text-xs text-slate-500">
                                                    {st.course} · {st.learningLevel ?? "Beginner"} · {st.preferredTimeSlot ?? "Flexible"}
                                                </div>
                                            </div>
                                            <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                                                {st.progressPercent ?? 15}%
                                            </span>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        {/* Notifications */}
                        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 space-y-4">
                            <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                <Bell size={16} className="text-emerald-600" /> Booking &amp; Replacement Notifications
                            </h3>
                            <div className="space-y-3 max-h-72 overflow-y-auto">
                                {(data.notifications ?? []).length === 0 ? (
                                    <p className="text-xs text-slate-500 py-6 text-center">No notifications yet.</p>
                                ) : (
                                    (data.notifications ?? []).slice(0, 6).map((n) => (
                                        <div
                                            key={n.id}
                                            className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 text-xs space-y-1"
                                        >
                                            <div className="font-bold text-slate-900 dark:text-white flex justify-between">
                                                <span>{n.title}</span>
                                                <span className="text-slate-400">{formatAbbreviatedDate(n.createdAt)}</span>
                                            </div>
                                            <p className="text-slate-600 dark:text-slate-300">{n.message}</p>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* TAB 2: CLASSES & ATTENDANCE */}
            {activeTab === "classes" && (
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-xs">
                    <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800">
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                            Assigned Classes &amp; Attendance Completion
                        </h2>
                        <p className="text-xs text-slate-500">
                            Only verified Completed classes accrue automatic teaching hours &amp; salary.
                        </p>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-sm">
                            <thead className="bg-slate-100/80 dark:bg-slate-800 text-xs uppercase text-slate-600 dark:text-slate-300">
                                <tr>
                                    <th className="py-3.5 pl-6 pr-4">Student</th>
                                    <th className="py-3.5 px-4">Course</th>
                                    <th className="py-3.5 px-4">Schedule</th>
                                    <th className="py-3.5 px-4">Status</th>
                                    <th className="py-3.5 pl-4 pr-6 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {data.bookings.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="py-10 text-center text-slate-500">
                                            No classes assigned to you yet.
                                        </td>
                                    </tr>
                                ) : (
                                    data.bookings.map((b) => (
                                        <tr key={b.id}>
                                            <td className="py-4 pl-6 pr-4">
                                                <div className="font-bold">{b.studentName}</div>
                                                <div className="text-xs font-mono text-slate-500">{b.bookingRef}</div>
                                            </td>
                                            <td className="py-4 px-4">{b.course}</td>
                                            <td className="py-4 px-4 text-xs whitespace-nowrap">
                                                {b.date} · {b.time} ({b.durationMinutes}m)
                                                {b.callPlatform && (
                                                    <div className="mt-1 flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                                                        <span>{b.callPlatform}</span>
                                                        {getClassJoinHref(b.callPlatform, b.callLink) && (
                                                            <a
                                                                href={getClassJoinHref(b.callPlatform, b.callLink)}
                                                                target={b.callLink?.startsWith("http") ? "_blank" : undefined}
                                                                rel={b.callLink?.startsWith("http") ? "noreferrer" : undefined}
                                                                className="inline-flex items-center gap-1 font-bold hover:underline"
                                                            >
                                                                <Video size={13} /> Join
                                                            </a>
                                                        )}
                                                    </div>
                                                )}
                                            </td>
                                            <td className="py-4 px-4">
                                                <StatusChip status={b.status} />
                                            </td>
                                            <td className="py-4 pl-4 pr-6 text-right whitespace-nowrap">
                                                {(b.status === "Confirmed" || b.status === "Rescheduled") && (
                                                    <div className="inline-flex gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                setAttendanceTarget(b.id);
                                                                setAttendanceStatus("Completed");
                                                            }}
                                                            className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 cursor-pointer"
                                                        >
                                                            Mark Attendance
                                                        </button>
                                                        <button
                                                            type="button"
                                                            disabled={busy}
                                                            onClick={() => void handleTriggerReplacement(b.id)}
                                                            className="px-3 py-1.5 rounded-lg border border-amber-300 text-amber-700 dark:text-amber-300 text-xs font-bold hover:bg-amber-50 cursor-pointer"
                                                        >
                                                            Report Unavailable
                                                        </button>
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* TAB 3: SALARY, DEDUCTIONS & DISPUTES */}
            {activeTab === "salary" && (
                <div className="space-y-6">
                    <div className="grid sm:grid-cols-4 gap-4">
                        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
                            <span className="text-xs font-semibold uppercase text-slate-500">Weekly Gross</span>
                            <div className="text-2xl font-extrabold text-emerald-700 dark:text-emerald-400 mt-1">
                                ${(metrics?.weeklySalaryGross ?? 0).toFixed(2)}
                            </div>
                        </div>
                        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
                            <span className="text-xs font-semibold uppercase text-slate-500">Monthly Gross</span>
                            <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                                ${(metrics?.monthlySalaryGross ?? 0).toFixed(2)}
                            </div>
                        </div>
                        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
                            <span className="text-xs font-semibold uppercase text-slate-500">Deductions</span>
                            <div className="text-2xl font-extrabold text-rose-600 mt-1">
                                -${(metrics?.totalDeductions ?? 0).toFixed(2)}
                            </div>
                        </div>
                        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
                            <span className="text-xs font-semibold uppercase text-slate-500">Net Payable</span>
                            <div className="text-2xl font-extrabold text-emerald-600 mt-1">
                                ${(metrics?.netMonthlySalary ?? 0).toFixed(2)}
                            </div>
                        </div>
                    </div>

                    <div className="grid lg:grid-cols-2 gap-6">
                        {/* Payout & Deduction History */}
                        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5">
                            <h3 className="font-bold text-slate-900 dark:text-white">Salary Payouts &amp; Deductions</h3>
                            <div className="space-y-3">
                                {(data.salary?.payouts ?? []).map((p) => (
                                    <div key={p.id} className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 flex justify-between items-center text-xs">
                                        <div>
                                            <div className="font-bold">{p.payoutRef} · {p.periodType} ({p.periodLabel})</div>
                                            <div className="text-slate-500">{p.completedClasses} classes · {p.teachingHours}h</div>
                                        </div>
                                        <div className="text-right">
                                            <div className="font-bold text-emerald-700">${p.netAmount.toFixed(2)}</div>
                                            <StatusChip status={p.status} />
                                        </div>
                                    </div>
                                ))}
                                {(data.salary?.deductions ?? []).map((d) => (
                                    <div key={d.id} className="p-3 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50/40 dark:bg-rose-950/20 flex justify-between items-center text-xs">
                                        <div>
                                            <div className="font-bold text-rose-700 dark:text-rose-300">Deduction: -${d.amount.toFixed(2)}</div>
                                            <div className="text-slate-600 dark:text-slate-400">{d.reason}</div>
                                        </div>
                                        <StatusChip status={d.status} />
                                    </div>
                                ))}
                                {(data.salary?.payouts ?? []).length === 0 && (data.salary?.deductions ?? []).length === 0 && (
                                    <p className="text-xs text-slate-500">No payouts or deductions logged yet.</p>
                                )}
                            </div>
                        </div>

                        {/* Dispute Submission */}
                        <form
                            onSubmit={handleSubmitDispute}
                            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4"
                        >
                            <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                <ShieldAlert size={16} className="text-amber-600" /> Dispute Attendance or Salary Deduction
                            </h3>
                            <div className="grid sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Dispute Type</label>
                                    <select
                                        value={disputeType}
                                        onChange={(e) => setDisputeType(e.target.value as typeof disputeType)}
                                        className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                                    >
                                        <option value="Salary Deduction">Salary Deduction</option>
                                        <option value="Attendance">Attendance</option>
                                        <option value="Hours Calculation">Hours Calculation</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Deduction / Booking Ref</label>
                                    <input
                                        type="text"
                                        value={disputeRef}
                                        onChange={(e) => setDisputeRef(e.target.value)}
                                        placeholder="Optional ID (e.g. BK-0001)"
                                        className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Explanation</label>
                                <textarea
                                    required
                                    rows={3}
                                    value={disputeReason}
                                    onChange={(e) => setDisputeReason(e.target.value)}
                                    placeholder="Explain why this attendance or deduction should be reviewed..."
                                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={busy}
                                className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 text-sm font-bold cursor-pointer"
                            >
                                Submit Dispute
                            </button>

                            {(data.salary?.disputes ?? []).length > 0 && (
                                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                                    <h4 className="text-xs font-bold uppercase text-slate-500">My Disputes</h4>
                                    {(data.salary?.disputes ?? []).map((dsp) => (
                                        <div key={dsp.id} className="text-xs flex justify-between items-center p-2 rounded-lg bg-slate-50 dark:bg-slate-800">
                                            <span>{dsp.disputeType}: {dsp.reason}</span>
                                            <StatusChip status={dsp.status} />
                                        </div>
                                    ))}
                                </div>
                            )}
                        </form>
                    </div>
                </div>
            )}

            {/* TAB 4: LEAVE & UNAVAILABILITY */}
            {activeTab === "leaves" && (
                <div className="grid lg:grid-cols-2 gap-6">
                    <form
                        onSubmit={handleSubmitLeave}
                        className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4"
                    >
                        <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            <AlertTriangle size={16} className="text-amber-600" /> Request Leave / Report Unavailability
                        </h3>
                        <p className="text-xs text-slate-500">
                            Submitting leave automatically triggers Smart Tutor Replacement for any classes scheduled on that date and notifies affected students.
                        </p>
                        <div className="grid sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Date</label>
                                <select
                                    value={leaveDate}
                                    onChange={(e) => setLeaveDate(e.target.value)}
                                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm"
                                >
                                    {upcomingDateChoices.map((d) => (
                                        <option key={d} value={d}>{d}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Time Slot (Optional)</label>
                                <select
                                    value={leaveSlot}
                                    onChange={(e) => setLeaveSlot(e.target.value)}
                                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm"
                                >
                                    <option value="">Full Day Unavailability</option>
                                    {CLASS_TIME_SLOTS.map((slot) => (
                                        <option key={slot} value={slot}>{slot}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Reason</label>
                            <textarea
                                required
                                rows={3}
                                value={leaveReason}
                                onChange={(e) => setLeaveReason(e.target.value)}
                                placeholder="Medical, family emergency, or schedule conflict..."
                                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={busy}
                            className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 text-sm font-bold cursor-pointer"
                        >
                            Submit Leave &amp; Auto-Replace Classes
                        </button>
                    </form>

                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
                        <h3 className="font-bold text-slate-900 dark:text-white">Leave &amp; Replacement Log</h3>
                        <div className="space-y-3">
                            {(data.leaves ?? []).length === 0 ? (
                                <p className="text-xs text-slate-500">No leave requests submitted.</p>
                            ) : (
                                (data.leaves ?? []).map((l) => (
                                    <div key={l.id} className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 text-xs flex justify-between items-center">
                                        <div>
                                            <div className="font-bold">{l.date} ({l.timeSlot || "Full Day"})</div>
                                            <div className="text-slate-500">{l.reason} · {l.replacementsTriggered} replacement(s)</div>
                                        </div>
                                        <StatusChip status={l.status} />
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* TAB 5: QUALIFICATIONS, SUBJECTS, LANGUAGES & AVAILABILITY */}
            {activeTab === "profile" && (
                <form
                    onSubmit={handleSaveProfile}
                    className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5"
                >
                    <div className="flex flex-wrap justify-between items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                        <div>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                <Award size={18} className="text-emerald-600" /> Qualifications, Subjects &amp; Availability
                            </h2>
                            <p className="text-xs text-slate-500">Smart booking &amp; replacement uses these attributes to match students.</p>
                        </div>
                        <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
                            <input
                                type="checkbox"
                                checked={profileForm.isAvailable}
                                onChange={(e) => setProfileForm({ ...profileForm, isAvailable: e.target.checked })}
                                className="h-4 w-4 text-emerald-600 rounded"
                            />
                            Available for New Bookings
                        </label>
                    </div>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Full Name</label>
                            <input
                                type="text"
                                value={profileForm.name}
                                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Country</label>
                            <input
                                type="text"
                                value={profileForm.country}
                                onChange={(e) => setProfileForm({ ...profileForm, country: e.target.value })}
                                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Experience (Years)</label>
                            <input
                                type="number"
                                min={0}
                                max={60}
                                value={profileForm.experienceYears}
                                onChange={(e) => setProfileForm({ ...profileForm, experienceYears: Number(e.target.value) })}
                                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                            />
                        </div>
                        <div className="sm:col-span-2">
                            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Qualifications / Ijazah</label>
                            <input
                                type="text"
                                value={profileForm.qualifications}
                                onChange={(e) => setProfileForm({ ...profileForm, qualifications: e.target.value })}
                                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Certificate / Degree Ref</label>
                            <input
                                type="text"
                                value={profileForm.certificateTitle}
                                onChange={(e) => setProfileForm({ ...profileForm, certificateTitle: e.target.value })}
                                placeholder="e.g. Al-Azhar Ijazah #4421"
                                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold uppercase text-slate-500 mb-2">Courses Taught</label>
                        <div className="flex flex-wrap gap-2">
                            {ACADEMY_COURSES.map((c) => {
                                const active = profileForm.subjects.includes(c);
                                return (
                                    <button
                                        key={c}
                                        type="button"
                                        onClick={() => toggleArrayField("subjects", c)}
                                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${
                                            active
                                                ? "bg-emerald-600 text-white border-emerald-600"
                                                : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                                        }`}
                                    >
                                        {c}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold uppercase text-slate-500 mb-2">Languages Spoken</label>
                        <div className="flex flex-wrap gap-2">
                            {TEACHING_LANGUAGES.map((l) => {
                                const active = profileForm.languages.includes(l);
                                return (
                                    <button
                                        key={l}
                                        type="button"
                                        onClick={() => toggleArrayField("languages", l)}
                                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${
                                            active
                                                ? "bg-emerald-600 text-white border-emerald-600"
                                                : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                                        }`}
                                    >
                                        {l}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold uppercase text-slate-500 mb-2">Available UTC Time Slots</label>
                        <div className="flex flex-wrap gap-2">
                            {CLASS_TIME_SLOTS.map((slot) => {
                                const active = profileForm.availabilitySlots.includes(slot);
                                return (
                                    <button
                                        key={slot}
                                        type="button"
                                        onClick={() => toggleArrayField("availabilitySlots", slot)}
                                        className={`px-3 py-1.5 min-h-[38px] rounded-full text-xs font-semibold border transition-all active:scale-[0.98] cursor-pointer ${
                                            active
                                                ? "bg-emerald-600 text-white border-emerald-600 shadow-xs"
                                                : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-emerald-400"
                                        }`}
                                    >
                                        <Clock size={11} className="inline mr-1" />
                                        {slot}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Bio</label>
                        <textarea
                            rows={3}
                            value={profileForm.bio}
                            onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={busy}
                        className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 text-sm font-bold cursor-pointer"
                    >
                        Save Tutor Profile &amp; Availability
                    </button>
                </form>
            )}

            {/* Attendance Modal */}
            {attendanceTarget !== null && (
                <div
                    onClick={() => setAttendanceTarget(null)}
                    className="fixed inset-0 z-50 bg-emerald-950/60 backdrop-blur-xs flex items-center justify-center p-4 qutor-animate-fade"
                >
                    <form
                        onSubmit={handleMarkAttendance}
                        onClick={(e) => e.stopPropagation()}
                        className="qutor-animate-modal bg-card text-card-foreground rounded-2xl border border-border p-5 sm:p-6 max-w-md w-full space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto"
                    >
                        <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                            Mark Class Attendance &amp; Progress
                        </h3>
                        <div>
                            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Attendance Outcome</label>
                            <select
                                value={attendanceStatus}
                                onChange={(e) => setAttendanceStatus(e.target.value as typeof attendanceStatus)}
                                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm"
                            >
                                <option value="Completed">Completed (Verified for Salary)</option>
                                <option value="Student Absent">Student Absent</option>
                                <option value="Tutor Absent">Tutor Absent</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Student Progress %</label>
                            <input
                                type="number"
                                min={0}
                                max={100}
                                value={progressPercent}
                                onChange={(e) => setProgressPercent(Number(e.target.value))}
                                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Lesson Notes (Surah / Rule Covered)</label>
                            <textarea
                                rows={3}
                                value={lessonNotes}
                                onChange={(e) => setLessonNotes(e.target.value)}
                                placeholder="e.g. Practiced Madd al-Mutassil and Surah Al-Mulk verses 1-10"
                                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                            />
                        </div>
                        <div className="flex gap-2 justify-end">
                            <button
                                type="button"
                                onClick={() => setAttendanceTarget(null)}
                                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={busy}
                                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                            >
                                Save Attendance
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}
