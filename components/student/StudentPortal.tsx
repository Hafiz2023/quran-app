"use client";

import { useMemo, useState } from "react";
import {
    Award,
    Bell,
    BookOpen,
    Calendar,
    CheckCircle2,
    Clock,
    CreditCard,
    FileText,
    GraduationCap,
    LayoutDashboard,
    Printer,
    RefreshCw,
    Search,
    Sparkles,
    User,
    Video,
    X,
} from "lucide-react";
import {
    ACADEMY_COURSES,
    CLASS_TIME_SLOTS,
    LEARNING_LEVELS,
    PAYMENT_GATEWAYS,
    TEACHING_LANGUAGES,
    type PaymentGateway,
} from "@/lib/constants/academy";
import { fetchWithTimeout } from "@/lib/http/fetchWithTimeout";
import { formatAbbreviatedDate } from "@/lib/utils/formatDate";
import { getClassJoinHref } from "@/lib/utils/classJoinLink";
import { StatusChip } from "@/components/admin/StatusChip";
import { PdfLibraryClient } from "@/components/library/PdfLibraryClient";
import type { DashboardPayload } from "@/components/dashboard/UserDashboardClient";

type StudentTab = "overview" | "book" | "classes" | "payments" | "library" | "profile";

export function StudentPortal({
    data,
    activeTab,
    setActiveTab,
    onRefresh,
}: {
    data: DashboardPayload;
    activeTab: StudentTab;
    setActiveTab: (tab: StudentTab) => void;
    onRefresh: () => Promise<void>;
}) {
    const [feedback, setFeedback] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    // Tutor search & booking state
    const [tutorSearch, setTutorSearch] = useState("");
    const [tutorCourseFilter, setTutorCourseFilter] = useState("All");
    const upcomingDateChoices = useMemo(() => {
        return Array.from({ length: 10 }, (_, idx) => {
            const d = new Date();
            d.setDate(d.getDate() + idx + 1);
            return formatAbbreviatedDate(d);
        });
    }, []);

    const occupiedStudentSlots = useMemo(() => {
        const set = new Set<string>();
        for (const b of data.bookings ?? []) {
            if (b.status === "Confirmed" || b.status === "Rescheduled") {
                set.add(`${b.date}__${b.time}`);
            }
        }
        return set;
    }, [data.bookings]);

    const firstOpenSlot = useMemo(() => {
        for (const d of upcomingDateChoices) {
            for (const slot of CLASS_TIME_SLOTS) {
                if (!occupiedStudentSlots.has(`${d}__${slot}`)) {
                    return { date: d, time: slot };
                }
            }
        }
        return { date: upcomingDateChoices[0], time: CLASS_TIME_SLOTS[5] };
    }, [upcomingDateChoices, occupiedStudentSlots]);

    const [bookingCourse, setBookingCourse] = useState(
        data.schedule?.course && data.schedule.course !== "Not Assigned"
            ? data.schedule.course
            : "Tajweed"
    );
    const [bookingPlanId, setBookingPlanId] = useState(
        data.activeSubscription?.planId ?? "Free Trial"
    );
    const [bookingTutorId, setBookingTutorId] = useState("auto");
    const [bookingDate, setBookingDate] = useState(() => firstOpenSlot.date);
    const [bookingTime, setBookingTime] = useState<string>(() => firstOpenSlot.time);
    const [bookingDuration, setBookingDuration] = useState(
        data.schedule?.durationMinutes ?? 45
    );

    // Reschedule modal state
    const [rescheduleId, setRescheduleId] = useState<number | null>(null);
    const [rescheduleDate, setRescheduleDate] = useState(bookingDate);
    const [rescheduleTime, setRescheduleTime] = useState<string>(bookingTime);

    // Payment checkout state
    const [selectedPlanId, setSelectedPlanId] = useState(
        data.plans?.[1]?.id ?? data.plans?.[0]?.id ?? ""
    );
    const [paymentGateway, setPaymentGateway] = useState<PaymentGateway>("JazzCash");
    const [paymentCourse, setPaymentCourse] = useState(bookingCourse);
    const [transactionRef, setTransactionRef] = useState("");
    const [senderAccount, setSenderAccount] = useState("");
    const [receiptModal, setReceiptModal] = useState<(NonNullable<DashboardPayload["payments"]>[number]) | null>(null);

    // Profile form state
    const [profileForm, setProfileForm] = useState({
        name: data.studentProfile?.name ?? data.user.name,
        phoneNumber: data.studentProfile?.phoneNumber ?? "",
        country: data.studentProfile?.country ?? "Global",
        timezone: data.studentProfile?.timezone ?? "UTC",
        preferredLanguage: data.studentProfile?.preferredLanguage ?? "English",
        learningLevel: data.studentProfile?.learningLevel ?? "Beginner",
        course: data.studentProfile?.course ?? "Tajweed",
    });

    const filteredTutors = useMemo(() => {
        const list = data.availableTutors ?? [];
        return list.filter((t) => {
            if (tutorCourseFilter !== "All") {
                const matchCourse =
                    (t.subjects ?? []).some((s) =>
                        s.toLowerCase().includes(tutorCourseFilter.toLowerCase())
                    ) || (t.courses ?? "").toLowerCase().includes(tutorCourseFilter.toLowerCase());
                if (!matchCourse) return false;
            }
            if (tutorSearch.trim()) {
                const q = tutorSearch.toLowerCase().trim();
                return (
                    t.name.toLowerCase().includes(q) ||
                    t.country.toLowerCase().includes(q) ||
                    (t.qualifications ?? "").toLowerCase().includes(q) ||
                    (t.languages ?? []).some((l) => l.toLowerCase().includes(q))
                );
            }
            return true;
        });
    }, [data.availableTutors, tutorSearch, tutorCourseFilter]);

    const selectedBookingPlan = useMemo(
        () => (data.plans ?? []).find((p) => p.id === bookingPlanId) ?? null,
        [data.plans, bookingPlanId]
    );

    const handleBookClass = async (e: React.FormEvent) => {
        e.preventDefault();
        setBusy(true);
        setError(null);
        setFeedback(null);
        const resolvedPlanLabel = selectedBookingPlan
            ? `${selectedBookingPlan.name} (${selectedBookingPlan.cadence})`
            : data.activeSubscription?.planName ?? "Free Trial";
        try {
            const res = await fetchWithTimeout("/api/bookings", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Idempotency-Key": `stu-${data.user.email}-${bookingDate}-${bookingTime}-${Date.now()}`,
                },
                body: JSON.stringify({
                    studentName: data.user.name,
                    email: data.user.email,
                    phone: profileForm.phoneNumber || "+923000000000",
                    course: bookingCourse,
                    plan: resolvedPlanLabel,
                    ...(selectedBookingPlan ? { planId: selectedBookingPlan.id } : {}),
                    date: bookingDate,
                    time: bookingTime,
                    tutorId: bookingTutorId,
                    durationMinutes: bookingDuration,
                    preferredLanguage: profileForm.preferredLanguage,
                    studentLevel: profileForm.learningLevel,
                    submittedRole: "student",
                    roleConfirmed: true,
                }),
            });
            const json = await res.json().catch(() => null);
            if (!res.ok) {
                setError(json?.error ?? "Unable to book class.");
                return;
            }
            setFeedback(
                `Class ${json?.booking?.bookingRef} booked with ${json?.booking?.tutorName ?? "Auto-Matched Tutor"} on ${bookingDate} at ${bookingTime}.`
            );
            await onRefresh();
            setActiveTab("classes");
        } catch {
            setError("Request timed out while booking your class.");
        } finally {
            setBusy(false);
        }
    };

    const handleCancelBooking = async (bookingId: number) => {
        setBusy(true);
        setError(null);
        setFeedback(null);
        try {
            const res = await fetchWithTimeout(`/api/bookings/${bookingId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action: "cancel", reason: "Student requested cancellation" }),
            });
            const json = await res.json().catch(() => null);
            if (!res.ok) {
                setError(json?.error ?? "Unable to cancel class.");
                return;
            }
            setFeedback("Class cancelled. Any eligible paid class credit was preserved.");
            await onRefresh();
        } catch {
            setError("Failed to cancel class.");
        } finally {
            setBusy(false);
        }
    };

    const handleRescheduleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!rescheduleId) return;
        setBusy(true);
        setError(null);
        setFeedback(null);
        try {
            const res = await fetchWithTimeout(`/api/bookings/${rescheduleId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    action: "reschedule",
                    newDate: rescheduleDate,
                    newTime: rescheduleTime,
                }),
            });
            const json = await res.json().catch(() => null);
            if (!res.ok) {
                setError(json?.error ?? "Unable to reschedule class.");
                return;
            }
            setFeedback(`Class rescheduled to ${rescheduleDate} at ${rescheduleTime}.`);
            setRescheduleId(null);
            await onRefresh();
        } catch {
            setError("Request timed out while rescheduling.");
        } finally {
            setBusy(false);
        }
    };

    const handlePaySubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedPlanId) return;
        setBusy(true);
        setError(null);
        setFeedback(null);
        try {
            const res = await fetchWithTimeout("/api/payments", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    planId: selectedPlanId,
                    course: paymentCourse,
                    gateway: paymentGateway,
                    transactionRef:
                        paymentGateway === "Online Card"
                            ? `CARD-${Date.now().toString(36).toUpperCase()}`
                            : transactionRef,
                    senderAccount,
                }),
            });
            const json = await res.json().catch(() => null);
            if (!res.ok) {
                setError(json?.error ?? "Payment submission failed.");
                return;
            }
            setTransactionRef("");
            setSenderAccount("");
            setFeedback(
                json.autoActivated
                    ? `Payment ${json.payment.receiptNumber} confirmed! Your subscription is now active.`
                    : `Payment ${json.payment.receiptNumber} submitted via ${paymentGateway}. Admin verification will activate your plan.`
            );
            await onRefresh();
        } catch {
            setError("Request timed out while processing payment.");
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
                setError(json?.error ?? "Unable to update profile.");
                return;
            }
            setFeedback("Your student profile has been updated.");
            await onRefresh();
        } catch {
            setError("Request timed out while saving profile.");
        } finally {
            setBusy(false);
        }
    };

    const markAllRead = async () => {
        await fetchWithTimeout("/api/notifications", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ markAll: true }),
        });
        await onRefresh();
    };

    const unreadNotifications = (data.notifications ?? []).filter((n) => !n.isRead).length;
    const activeSub = data.activeSubscription;
    const remainingCredits =
        activeSub?.remainingCredits ?? data.studentProfile?.remainingCredits ?? 0;

    const tabs: Array<{ id: StudentTab; label: string; icon: React.ReactNode; badge?: number }> = [
        { id: "overview", label: "Overview", icon: <LayoutDashboard size={16} /> },
        { id: "book", label: "Browse & Book Tutor", icon: <Search size={16} /> },
        { id: "classes", label: "My Classes & Progress", icon: <Calendar size={16} /> },
        { id: "payments", label: "Plans & Payments", icon: <CreditCard size={16} /> },
        { id: "library", label: "PDF Book Store", icon: <BookOpen size={16} /> },
        { id: "profile", label: "Profile & Alerts", icon: <User size={16} />, badge: unreadNotifications },
    ];

    const selectedGatewayCfg = data.gateways?.[paymentGateway];

    return (
        <div className="space-y-6">
            {/* Sub-navigation bar */}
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
                        {t.badge !== undefined && t.badge > 0 && (
                            <span className="rounded-full bg-amber-400 text-slate-950 px-1.5 py-0.5 text-[10px] font-bold">
                                {t.badge}
                            </span>
                        )}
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
                        <div className="bg-card rounded-2xl border border-border p-5 shadow-xs qutor-card-hover space-y-1.5">
                            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                Remaining Credits
                            </span>
                            <div className="text-3xl font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">
                                {remainingCredits}
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                {activeSub ? `${activeSub.planName} (${activeSub.cadence})` : "Trial / Free Tier"}
                            </p>
                        </div>

                        <div className="bg-card rounded-2xl border border-border p-5 shadow-xs qutor-card-hover space-y-1.5">
                            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                Subscription Expiry
                            </span>
                            <div className="text-xl font-bold text-slate-900 dark:text-white">
                                {activeSub ? formatAbbreviatedDate(activeSub.expiresAt) : "No Active Plan"}
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Fee Status: <strong className="text-emerald-600 dark:text-emerald-400">{data.studentProfile?.feeStatus ?? "Unpaid"}</strong>
                            </p>
                        </div>

                        <div className="bg-card rounded-2xl border border-border p-5 shadow-xs qutor-card-hover space-y-1.5">
                            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                Weekly Attendance Rate
                            </span>
                            <div className="text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                                {data.attendanceStats?.attendanceRate ?? 100}%
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                {data.attendanceStats?.completedCount ?? 0} completed · {data.attendanceStats?.upcomingCount ?? 0} upcoming
                            </p>
                        </div>

                        <div className="bg-card rounded-2xl border border-border p-5 shadow-xs qutor-card-hover space-y-1.5">
                            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                Course Progress
                            </span>
                            <div className="text-3xl font-extrabold text-amber-600 dark:text-amber-400 tabular-nums">
                                {data.studentProfile?.progressPercent ?? 15}%
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                                {data.schedule?.course} ({data.studentProfile?.learningLevel ?? "Beginner"})
                            </p>
                        </div>
                    </div>

                    <div className="grid lg:grid-cols-3 gap-6">
                        {/* Current Tutor & Progress */}
                        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs space-y-5">
                            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                                <div>
                                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                                        My Learning Track &amp; Assigned Tutor
                                    </h2>
                                    <p className="text-xs text-slate-500">
                                        {data.studentProfile?.progress || "Ongoing weekly curriculum"}
                                    </p>
                                </div>
                                <StatusChip status={data.schedule?.status ?? "Active"} />
                            </div>

                            <div className="grid sm:grid-cols-3 gap-4">
                                <div className="rounded-xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200/70 dark:border-emerald-800 p-4">
                                    <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                                        <GraduationCap size={14} /> Assigned Tutor
                                    </div>
                                    <div className="font-bold text-slate-900 dark:text-white mt-1">
                                        {data.schedule?.assignedTutorName || "Smart Auto-Assign"}
                                    </div>
                                </div>
                                <div className="rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 p-4">
                                    <div className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                                        <Clock size={14} /> Class Schedule
                                    </div>
                                    <div className="font-bold text-slate-900 dark:text-white mt-1 text-sm">
                                        {data.schedule?.preferredTimeSlot || "Flexible"}
                                    </div>
                                </div>
                                <div className="rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 p-4">
                                    <div className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                                        <Award size={14} /> Course &amp; Level
                                    </div>
                                    <div className="font-bold text-slate-900 dark:text-white mt-1 text-sm">
                                        {data.schedule?.course} · {data.studentProfile?.learningLevel ?? "Beginner"}
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="flex justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
                                    <span>Curriculum Completion</span>
                                    <span>{data.studentProfile?.progressPercent ?? 15}%</span>
                                </div>
                                <div className="h-3 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                                    <div
                                        className="h-full rounded-full bg-emerald-600 transition-all duration-500"
                                        style={{ width: `${data.studentProfile?.progressPercent ?? 15}%` }}
                                    />
                                </div>
                            </div>

                            <div className="flex flex-wrap gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setActiveTab("book")}
                                    className="rounded-full bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 text-xs font-bold cursor-pointer"
                                >
                                    + Book New Class
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setActiveTab("payments")}
                                    className="rounded-full border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 px-5 py-2.5 text-xs font-bold hover:bg-emerald-50 dark:hover:bg-slate-800 cursor-pointer"
                                >
                                    Manage Subscription Plan
                                </button>
                            </div>
                        </div>

                        {/* Notifications & Reminders */}
                        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs space-y-4">
                            <div className="flex items-center justify-between">
                                <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                    <Bell size={16} className="text-emerald-600" /> Reminders &amp; Alerts
                                </h3>
                                {unreadNotifications > 0 && (
                                    <button
                                        type="button"
                                        onClick={() => void markAllRead()}
                                        className="text-xs font-semibold text-emerald-600 hover:underline cursor-pointer"
                                    >
                                        Mark all read
                                    </button>
                                )}
                            </div>
                            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                                {(data.notifications ?? []).length === 0 ? (
                                    <p className="text-xs text-slate-500 py-8 text-center">
                                        No class reminders or notifications yet.
                                    </p>
                                ) : (
                                    (data.notifications ?? []).slice(0, 6).map((n) => (
                                        <div
                                            key={n.id}
                                            className={`p-3 rounded-xl border text-xs space-y-1 ${
                                                n.isRead
                                                    ? "border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40"
                                                    : "border-emerald-200 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/40"
                                            }`}
                                        >
                                            <div className="font-bold text-slate-900 dark:text-white flex justify-between gap-2">
                                                <span>{n.title}</span>
                                                <span className="text-[10px] text-slate-400">
                                                    {formatAbbreviatedDate(n.createdAt)}
                                                </span>
                                            </div>
                                            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                                                {n.message}
                                            </p>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* TAB 2: BROWSE VERIFIED TUTORS & SMART BOOKING */}
            {activeTab === "book" && (
                <div className="grid lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 space-y-4">
                        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 flex flex-col sm:flex-row gap-3">
                            <div className="relative flex-1">
                                <Search size={16} className="absolute left-3 top-3 text-slate-400" />
                                <input
                                    type="text"
                                    value={tutorSearch}
                                    onChange={(e) => setTutorSearch(e.target.value)}
                                    placeholder="Search verified tutors by name, language, or Ijazah..."
                                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm outline-none focus:border-emerald-500"
                                />
                            </div>
                            <select
                                value={tutorCourseFilter}
                                onChange={(e) => setTutorCourseFilter(e.target.value)}
                                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                            >
                                <option value="All">All Courses</option>
                                {ACADEMY_COURSES.map((c) => (
                                    <option key={c} value={c}>{c}</option>
                                ))}
                            </select>
                        </div>

                        <div className="grid sm:grid-cols-2 gap-4">
                            {filteredTutors.map((t) => {
                                const selected = bookingTutorId === String(t.id);
                                return (
                                    <div
                                        key={t.id}
                                        className={`bg-white dark:bg-slate-900 rounded-2xl border p-5 space-y-3 transition-all ${
                                            selected
                                                ? "border-emerald-600 ring-2 ring-emerald-500/20"
                                                : "border-slate-200/80 dark:border-slate-800"
                                        }`}
                                    >
                                        <div className="flex justify-between items-start gap-2">
                                            <div>
                                                <h3 className="font-bold text-slate-900 dark:text-white">{t.name}</h3>
                                                <p className="text-xs text-slate-500">
                                                    {t.country} · {t.experienceYears ?? 4}+ yrs · ★ {t.rating?.toFixed(1) ?? "4.9"}
                                                </p>
                                            </div>
                                            <span className="text-xs font-bold px-2 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                                                ${t.hourlyRate ?? 15}/hr
                                            </span>
                                        </div>
                                        <p className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold">
                                            {t.qualifications ?? "Certified Quran Instructor"}
                                        </p>
                                        <p className="text-xs text-slate-600 dark:text-slate-400">
                                            Languages: {(t.languages ?? ["English", "Arabic"]).join(", ")}
                                        </p>
                                        <div className="flex flex-wrap gap-1">
                                            {(t.subjects ?? []).map((sub) => (
                                                <span
                                                    key={sub}
                                                    className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[11px] font-medium"
                                                >
                                                    {sub}
                                                </span>
                                            ))}
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setBookingTutorId(String(t.id))}
                                            className={`w-full py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                                                selected
                                                    ? "bg-emerald-600 text-white"
                                                    : "bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-emerald-50"
                                            }`}
                                        >
                                            {selected ? "Selected for Booking" : "Select This Tutor"}
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <form
                        onSubmit={handleBookClass}
                        className="bg-card rounded-2xl border border-emerald-200/80 dark:border-emerald-900/60 p-5 sm:p-6 shadow-xs space-y-4 h-fit lg:sticky lg:top-24"
                    >
                        <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                            <Sparkles size={18} className="text-emerald-600" />
                            <div>
                                <h3 className="font-bold text-slate-900 dark:text-white">Smart Class Booking</h3>
                                <p className="text-xs text-slate-500">Double-booking protected · Auto-matching enabled</p>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Course</label>
                            <select
                                value={bookingCourse}
                                onChange={(e) => setBookingCourse(e.target.value)}
                                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm"
                            >
                                {ACADEMY_COURSES.map((c) => (
                                    <option key={c} value={c}>{c}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Plan</label>
                            <select
                                value={bookingPlanId}
                                onChange={(e) => {
                                    const nextId = e.target.value;
                                    setBookingPlanId(nextId);
                                    const matched = (data.plans ?? []).find((p) => p.id === nextId);
                                    if (matched) setBookingDuration(matched.sessionDurationMinutes);
                                }}
                                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm"
                            >
                                <option value="Free Trial">Free Trial</option>
                                {(data.plans ?? []).map((p) => (
                                    <option key={p.id} value={p.id}>
                                        {p.name} ({p.cadence} · ${p.price})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Tutor Assignment</label>
                            <select
                                value={bookingTutorId}
                                onChange={(e) => setBookingTutorId(e.target.value)}
                                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm"
                            >
                                <option value="auto">✨ Smart Auto-Assign Best Verified Tutor</option>
                                {(data.availableTutors ?? []).map((t) => (
                                    <option key={t.id} value={String(t.id)}>
                                        {t.name} ({t.country})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Date</label>
                                <select
                                    value={bookingDate}
                                    onChange={(e) => setBookingDate(e.target.value)}
                                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm"
                                >
                                    {upcomingDateChoices.map((d) => (
                                        <option key={d} value={d}>{d}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Time (UTC)</label>
                                <select
                                    value={bookingTime}
                                    onChange={(e) => setBookingTime(e.target.value)}
                                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm"
                                >
                                    {CLASS_TIME_SLOTS.map((slot) => {
                                        const isTaken = occupiedStudentSlots.has(`${bookingDate}__${slot}`);
                                        return (
                                            <option key={slot} value={slot}>
                                                {slot}{isTaken ? " (Already Booked)" : ""}
                                            </option>
                                        );
                                    })}
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Duration</label>
                            <select
                                value={bookingDuration}
                                onChange={(e) => setBookingDuration(Number(e.target.value))}
                                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm"
                            >
                                <option value={30}>30 Minutes</option>
                                <option value={45}>45 Minutes</option>
                                <option value={60}>60 Minutes</option>
                            </select>
                        </div>

                        <button
                            type="submit"
                            disabled={busy}
                            className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white py-3 text-sm font-bold transition-colors disabled:opacity-60 cursor-pointer"
                        >
                            {busy ? "Scheduling..." : "Confirm & Book Class"}
                        </button>
                    </form>
                </div>
            )}

            {/* TAB 3: MY CLASSES, RESCHEDULE, CANCEL & REPLACEMENT HISTORY */}
            {activeTab === "classes" && (
                <div className="space-y-6">
                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-xs">
                        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                                    My Scheduled &amp; Completed Classes
                                </h2>
                                <p className="text-xs text-slate-500">
                                    Policy: Cancel at least {data.policy?.cancellationWindowHours ?? 4}h ahead to preserve paid credits.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setActiveTab("book")}
                                className="rounded-full bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 text-xs font-bold cursor-pointer"
                            >
                                + Book Class
                            </button>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse text-sm">
                                <thead className="bg-slate-100/80 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-xs uppercase text-slate-600 dark:text-slate-300">
                                    <tr>
                                        <th className="py-3.5 pl-6 pr-4">Ref &amp; Tutor</th>
                                        <th className="py-3.5 px-4">Course</th>
                                        <th className="py-3.5 px-4">Date &amp; Time</th>
                                        <th className="py-3.5 px-4">Lesson Notes</th>
                                        <th className="py-3.5 px-4">Status</th>
                                        <th className="py-3.5 pl-4 pr-6 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                    {data.bookings.length === 0 ? (
                                        <tr>
                                            <td colSpan={6} className="py-10 text-center text-slate-500">
                                                No classes scheduled yet.
                                            </td>
                                        </tr>
                                    ) : (
                                        data.bookings.map((b) => {
                                            const canModify =
                                                b.status === "Confirmed" ||
                                                b.status === "Rescheduled" ||
                                                b.status === "Needs Reschedule";
                                            return (
                                                <tr key={b.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                                                    <td className="py-4 pl-6 pr-4">
                                                        <div className="font-bold text-slate-900 dark:text-white">
                                                            {b.tutorName || "Assigned Tutor"}
                                                        </div>
                                                        <div className="text-xs font-mono text-slate-500">{b.bookingRef}</div>
                                                    </td>
                                                    <td className="py-4 px-4 font-medium">{b.course}</td>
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
                                                    <td className="py-4 px-4 text-xs text-slate-500 max-w-xs truncate">
                                                        {b.lessonNotes || "—"}
                                                    </td>
                                                    <td className="py-4 px-4">
                                                        <StatusChip status={b.status} />
                                                    </td>
                                                    <td className="py-4 pl-4 pr-6 text-right whitespace-nowrap">
                                                        {canModify ? (
                                                            <div className="inline-flex items-center gap-2">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        setRescheduleId(b.id);
                                                                        setRescheduleDate(b.date);
                                                                        setRescheduleTime(b.time);
                                                                    }}
                                                                    className="px-2.5 py-1.5 rounded-lg border border-emerald-200 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 cursor-pointer"
                                                                >
                                                                    Reschedule
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    disabled={busy}
                                                                    onClick={() => void handleCancelBooking(b.id)}
                                                                    className="px-2.5 py-1.5 rounded-lg border border-rose-200 text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
                                                                >
                                                                    Cancel
                                                                </button>
                                                            </div>
                                                        ) : (
                                                            <span className="text-xs text-slate-400">—</span>
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {(data.replacements ?? []).length > 0 && (
                        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-amber-200/80 dark:border-amber-900 p-6 space-y-3">
                            <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                <RefreshCw size={16} className="text-amber-600" /> Tutor Replacement History
                            </h3>
                            <div className="space-y-2">
                                {(data.replacements ?? []).map((rep) => (
                                    <div
                                        key={rep.id}
                                        className="p-3 rounded-xl bg-amber-50/50 dark:bg-amber-950/30 border border-amber-200/60 dark:border-amber-900 text-xs flex flex-wrap justify-between gap-2"
                                    >
                                        <span>
                                            <strong>{rep.bookingRef}</strong> ({rep.date} · {rep.time}):{" "}
                                            {rep.originalTutorName} →{" "}
                                            <strong className="text-emerald-700 dark:text-emerald-400">
                                                {rep.replacementTutorName ?? "Needs Reschedule"}
                                            </strong>{" "}
                                            ({rep.reason})
                                        </span>
                                        <span className="font-bold text-emerald-700 dark:text-emerald-400">
                                            {rep.creditsPreserved ? "Credits Preserved ✓" : ""}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* TAB 4: SUBSCRIPTION PLANS, PAYMENT CHECKOUT & RECEIPTS */}
            {activeTab === "payments" && (
                <div className="space-y-6">
                    <div className="grid lg:grid-cols-3 gap-6">
                        <form
                            onSubmit={handlePaySubmit}
                            className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs space-y-5"
                        >
                            <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
                                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                                    Purchase or Renew Subscription Plan
                                </h2>
                                <p className="text-xs text-slate-500">
                                    Choose Weekly, Monthly, or Yearly plan and pay via JazzCash, EasyPaisa, Bank Transfer, or Online Card.
                                </p>
                            </div>

                            <div className="grid sm:grid-cols-2 gap-3">
                                {(data.plans ?? []).map((plan) => {
                                    const active = selectedPlanId === plan.id;
                                    return (
                                        <button
                                            key={plan.id}
                                            type="button"
                                            onClick={() => setSelectedPlanId(plan.id)}
                                            className={`text-left p-4 rounded-xl border-2 transition-all cursor-pointer ${
                                                active
                                                    ? "border-emerald-600 bg-emerald-50/50 dark:bg-emerald-950/30"
                                                    : "border-slate-200 dark:border-slate-700 hover:border-emerald-300"
                                            }`}
                                        >
                                            <div className="flex justify-between items-center">
                                                <span className="text-xs font-bold uppercase text-emerald-700 dark:text-emerald-400">
                                                    {plan.cadence}
                                                </span>
                                                <span className="text-lg font-extrabold text-slate-900 dark:text-white">
                                                    ${plan.price}
                                                </span>
                                            </div>
                                            <div className="font-bold text-slate-900 dark:text-white mt-1">{plan.name}</div>
                                            <div className="text-xs text-slate-500 mt-0.5">
                                                {plan.creditsIncluded} classes · {plan.sessionDurationMinutes} mins
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="grid sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                                        Course Enrollment
                                    </label>
                                    <select
                                        value={paymentCourse}
                                        onChange={(e) => setPaymentCourse(e.target.value)}
                                        className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm"
                                    >
                                        {ACADEMY_COURSES.map((c) => (
                                            <option key={c} value={c}>{c}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                                        Payment Method
                                    </label>
                                    <select
                                        value={paymentGateway}
                                        onChange={(e) => setPaymentGateway(e.target.value as PaymentGateway)}
                                        className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm"
                                    >
                                        {PAYMENT_GATEWAYS.map((g) => (
                                            <option key={g} value={g}>{g}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {selectedGatewayCfg && (
                                <div className="rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 p-4 text-xs space-y-1">
                                    <div className="font-bold text-emerald-800 dark:text-emerald-300">
                                        {paymentGateway} Account: {selectedGatewayCfg.accountTitle} ({selectedGatewayCfg.accountNumber})
                                    </div>
                                    <p className="text-emerald-700 dark:text-emerald-400">{selectedGatewayCfg.instructions}</p>
                                </div>
                            )}

                            {paymentGateway !== "Online Card" && (
                                <div className="grid sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                                            Transaction ID / Reference
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={transactionRef}
                                            onChange={(e) => setTransactionRef(e.target.value)}
                                            placeholder="e.g. TID-9845231029"
                                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                                            Sender Account / Mobile
                                        </label>
                                        <input
                                            type="text"
                                            value={senderAccount}
                                            onChange={(e) => setSenderAccount(e.target.value)}
                                            placeholder="e.g. 0300-XXXXXXX"
                                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm"
                                        />
                                    </div>
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={busy || !selectedPlanId}
                                className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white py-3 text-sm font-bold cursor-pointer disabled:opacity-60"
                            >
                                {busy
                                    ? "Submitting..."
                                    : paymentGateway === "Online Card"
                                      ? "Pay Now & Activate Instantly"
                                      : `Submit ${paymentGateway} Payment for Verification`}
                            </button>
                        </form>

                        {/* Active Plan Card */}
                        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs space-y-4 h-fit">
                            <h3 className="font-bold text-slate-900 dark:text-white">Current Subscription</h3>
                            {activeSub ? (
                                <div className="space-y-3 text-sm">
                                    <div className="p-4 rounded-xl bg-emerald-600 text-white space-y-1">
                                        <div className="text-xs uppercase font-bold text-emerald-200">
                                            {activeSub.cadence} Plan Active
                                        </div>
                                        <div className="text-xl font-extrabold">{activeSub.planName}</div>
                                        <div className="text-xs text-emerald-100">
                                            Course: {activeSub.course}
                                        </div>
                                    </div>
                                    <div className="flex justify-between text-xs">
                                        <span className="text-slate-500">Remaining Credits</span>
                                        <span className="font-bold">{activeSub.remainingCredits} / {activeSub.totalCredits}</span>
                                    </div>
                                    <div className="flex justify-between text-xs">
                                        <span className="text-slate-500">Classes / Week</span>
                                        <span className="font-bold">{activeSub.classesPerWeek}</span>
                                    </div>
                                    <div className="flex justify-between text-xs">
                                        <span className="text-slate-500">Expires On</span>
                                        <span className="font-bold">{formatAbbreviatedDate(activeSub.expiresAt)}</span>
                                    </div>
                                </div>
                            ) : (
                                <p className="text-xs text-slate-500">
                                    No active subscription yet. Choose a Weekly, Monthly, or Yearly plan on the left to unlock full scheduling and paid library books.
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Payment History & Receipts */}
                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-xs">
                        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800">
                            <h3 className="font-bold text-slate-900 dark:text-white">Payment History &amp; Receipts</h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse text-sm">
                                <thead className="bg-slate-100/80 dark:bg-slate-800 text-xs uppercase text-slate-600 dark:text-slate-300">
                                    <tr>
                                        <th className="py-3.5 pl-6 pr-4">Receipt</th>
                                        <th className="py-3.5 px-4">Plan &amp; Course</th>
                                        <th className="py-3.5 px-4">Gateway &amp; Ref</th>
                                        <th className="py-3.5 px-4">Amount</th>
                                        <th className="py-3.5 px-4">Status</th>
                                        <th className="py-3.5 pl-4 pr-6 text-right">Receipt</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                    {(data.payments ?? []).length === 0 ? (
                                        <tr>
                                            <td colSpan={6} className="py-10 text-center text-slate-500">
                                                No payments recorded yet.
                                            </td>
                                        </tr>
                                    ) : (
                                        (data.payments ?? []).map((p) => (
                                            <tr key={p.id}>
                                                <td className="py-4 pl-6 pr-4 font-mono text-xs font-bold">
                                                    {p.receiptNumber}
                                                </td>
                                                <td className="py-4 px-4">
                                                    <div className="font-semibold">{p.planName}</div>
                                                    <div className="text-xs text-slate-500">{p.course}</div>
                                                </td>
                                                <td className="py-4 px-4 text-xs">
                                                    <div>{p.gateway}</div>
                                                    <div className="font-mono text-slate-500">{p.transactionRef}</div>
                                                </td>
                                                <td className="py-4 px-4 font-bold tabular-nums">${p.amount}</td>
                                                <td className="py-4 px-4">
                                                    <StatusChip status={p.status} />
                                                </td>
                                                <td className="py-4 pl-4 pr-6 text-right">
                                                    <button
                                                        type="button"
                                                        onClick={() => setReceiptModal(p)}
                                                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-emerald-50 cursor-pointer"
                                                    >
                                                        <FileText size={13} /> View Receipt
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* TAB 5: PDF BOOK STORE */}
            {activeTab === "library" && <PdfLibraryClient compact />}

            {/* TAB 6: PROFILE & NOTIFICATIONS */}
            {activeTab === "profile" && (
                <div className="grid lg:grid-cols-2 gap-6">
                    <form
                        onSubmit={handleSaveProfile}
                        className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs space-y-4"
                    >
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3">
                            Student Profile &amp; Learning Preferences
                        </h2>
                        <div className="grid sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Full Name</label>
                                <input
                                    type="text"
                                    value={profileForm.name}
                                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Phone</label>
                                <input
                                    type="text"
                                    value={profileForm.phoneNumber}
                                    onChange={(e) => setProfileForm({ ...profileForm, phoneNumber: e.target.value })}
                                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Preferred Language</label>
                                <select
                                    value={profileForm.preferredLanguage}
                                    onChange={(e) => setProfileForm({ ...profileForm, preferredLanguage: e.target.value })}
                                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                                >
                                    {TEACHING_LANGUAGES.map((l) => (
                                        <option key={l} value={l}>{l}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Learning Level</label>
                                <select
                                    value={profileForm.learningLevel}
                                    onChange={(e) => setProfileForm({ ...profileForm, learningLevel: e.target.value })}
                                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                                >
                                    {LEARNING_LEVELS.map((lvl) => (
                                        <option key={lvl} value={lvl}>{lvl}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Primary Course</label>
                                <select
                                    value={profileForm.course}
                                    onChange={(e) => setProfileForm({ ...profileForm, course: e.target.value })}
                                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                                >
                                    {ACADEMY_COURSES.map((c) => (
                                        <option key={c} value={c}>{c}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Country / Timezone</label>
                                <input
                                    type="text"
                                    value={profileForm.country}
                                    onChange={(e) => setProfileForm({ ...profileForm, country: e.target.value })}
                                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                                />
                            </div>
                        </div>
                        <button
                            type="submit"
                            disabled={busy}
                            className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 text-sm font-bold cursor-pointer"
                        >
                            Save Student Profile
                        </button>
                    </form>

                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs space-y-4">
                        <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white">All Notifications</h2>
                            <button
                                type="button"
                                onClick={() => void markAllRead()}
                                className="text-xs font-bold text-emerald-600 hover:underline cursor-pointer"
                            >
                                Mark all read
                            </button>
                        </div>
                        <div className="space-y-3 max-h-96 overflow-y-auto">
                            {(data.notifications ?? []).map((n) => (
                                <div
                                    key={n.id}
                                    className={`p-3.5 rounded-xl border text-xs ${
                                        n.isRead
                                            ? "border-slate-100 dark:border-slate-800"
                                            : "border-emerald-200 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/30"
                                    }`}
                                >
                                    <div className="font-bold text-slate-900 dark:text-white">{n.title}</div>
                                    <p className="text-slate-600 dark:text-slate-300 mt-1">{n.message}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Reschedule Modal */}
            {rescheduleId !== null && (
                <div
                    onClick={() => setRescheduleId(null)}
                    className="fixed inset-0 z-50 bg-emerald-950/60 backdrop-blur-xs flex items-center justify-center p-4 qutor-animate-fade"
                >
                    <form
                        onSubmit={handleRescheduleSubmit}
                        onClick={(e) => e.stopPropagation()}
                        className="qutor-animate-modal bg-card text-card-foreground rounded-2xl border border-border p-5 sm:p-6 max-w-md w-full space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto"
                    >
                        <div className="flex justify-between items-center">
                            <h3 className="font-bold text-lg text-slate-900 dark:text-white">Reschedule Class</h3>
                            <button
                                type="button"
                                onClick={() => setRescheduleId(null)}
                                className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                                aria-label="Close reschedule modal"
                            >
                                <X size={18} />
                            </button>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold uppercase text-slate-500 dark:text-slate-400 mb-1">New Date</label>
                            <select
                                value={rescheduleDate}
                                onChange={(e) => setRescheduleDate(e.target.value)}
                                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm"
                            >
                                {upcomingDateChoices.map((d) => (
                                    <option key={d} value={d}>{d}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold uppercase text-slate-500 dark:text-slate-400 mb-1">New Time (UTC)</label>
                            <select
                                value={rescheduleTime}
                                onChange={(e) => setRescheduleTime(e.target.value)}
                                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm"
                            >
                                {CLASS_TIME_SLOTS.map((slot) => (
                                    <option key={slot} value={slot}>{slot}</option>
                                ))}
                            </select>
                        </div>
                        <button
                            type="submit"
                            disabled={busy}
                            className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 min-h-[44px] text-sm font-bold transition-all active:scale-[0.98] cursor-pointer"
                        >
                            Confirm Reschedule
                        </button>
                    </form>
                </div>
            )}

            {/* Receipt Modal */}
            {receiptModal && (
                <div
                    onClick={() => setReceiptModal(null)}
                    className="fixed inset-0 z-50 bg-emerald-950/60 backdrop-blur-xs flex items-center justify-center p-4 qutor-animate-fade"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="qutor-animate-modal bg-card text-card-foreground rounded-2xl border border-border p-5 sm:p-6 max-w-md w-full space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto"
                    >
                        <div className="flex justify-between items-center border-b border-border pb-3">
                            <div>
                                <span className="text-xs font-bold uppercase text-emerald-600 dark:text-emerald-400">Qutor Academy Receipt</span>
                                <h3 className="font-bold text-lg font-mono">{receiptModal.receiptNumber}</h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setReceiptModal(null)}
                                className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer no-print"
                                aria-label="Close receipt"
                            >
                                <X size={18} />
                            </button>
                        </div>
                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between gap-2">
                                <span className="text-slate-500 dark:text-slate-400">Student</span>
                                <span className="font-semibold text-right">{receiptModal.studentName}</span>
                            </div>
                            <div className="flex justify-between gap-2">
                                <span className="text-slate-500 dark:text-slate-400">Plan</span>
                                <span className="font-semibold text-right">{receiptModal.planName}</span>
                            </div>
                            <div className="flex justify-between gap-2">
                                <span className="text-slate-500 dark:text-slate-400">Course</span>
                                <span className="font-semibold text-right">{receiptModal.course}</span>
                            </div>
                            <div className="flex justify-between gap-2">
                                <span className="text-slate-500 dark:text-slate-400">Gateway</span>
                                <span className="font-semibold text-right">{receiptModal.gateway}</span>
                            </div>
                            <div className="flex justify-between gap-2">
                                <span className="text-slate-500 dark:text-slate-400">Reference</span>
                                <span className="font-mono text-xs text-right break-all">{receiptModal.transactionRef}</span>
                            </div>
                            <div className="flex justify-between items-center gap-2">
                                <span className="text-slate-500 dark:text-slate-400">Status</span>
                                <StatusChip status={receiptModal.status} />
                            </div>
                            <div className="flex justify-between border-t border-border pt-2 text-base font-extrabold">
                                <span>Total Paid</span>
                                <span className="text-emerald-700 dark:text-emerald-400">${receiptModal.amount} {receiptModal.currency}</span>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => window.print()}
                            className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 min-h-[44px] text-sm font-bold inline-flex items-center justify-center gap-2 no-print transition-all active:scale-[0.98] cursor-pointer"
                        >
                            <Printer size={16} /> Print / Save PDF Receipt
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
