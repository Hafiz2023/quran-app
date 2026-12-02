"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import {
    BookOpen,
    Calendar,
    CheckCircle2,
    Clock,
    Globe,
    GraduationCap,
    LogOut,
    Save,
    Sparkles,
    User,
    Users,
} from "lucide-react";
import { SortableHeader } from "@/components/admin/SortableHeader";
import { StatusChip } from "@/components/admin/StatusChip";
import { TableSearchBar } from "@/components/admin/TableSearchBar";
import { UnderlineTabs } from "@/components/admin/UnderlineTabs";
import { fetchWithTimeout } from "@/lib/http/fetchWithTimeout";
import { formatAbbreviatedDate } from "@/lib/utils/formatDate";
import { compareValues, toggleSortState, type SortState } from "@/lib/utils/tableSort";

interface StudentSchedule {
    assignedTutorId: string | null;
    assignedTutorName: string | null;
    preferredTimeSlot: string | null;
    course: string;
    durationMinutes: number;
    status: string;
}

interface BookingItem {
    id: number;
    bookingRef: string;
    studentName: string;
    course: string;
    date: string;
    time: string;
    durationMinutes: number;
    tutorName?: string;
    status: string;
    createdAt: string;
}

interface LeadItem {
    id: number;
    serialNumber: string;
    fullName: string;
    submittedRole: "student" | "tutor";
    selectedTutorName?: string;
    preferredTime?: string;
    source: string;
    status: string;
    createdAt: string;
}

interface PublicTutor {
    id: number;
    name: string;
    country: string;
    courses?: string;
}

interface DashboardResponse {
    role: "student" | "tutor";
    user: { name: string; email: string; role: "student" | "tutor" };
    schedule?: StudentSchedule;
    tutorProfile?: {
        id: number;
        serialNumber?: string;
        name: string;
        country: string;
        courses?: string;
        status: string;
        inviteStatus: string;
        hoursWorked: number;
        students: number;
    } | null;
    bookings: BookingItem[];
    leads: LeadItem[];
    availableTutors?: PublicTutor[];
}

const TIME_SLOTS = [
    "Mon & Wed · 09:00 AM UTC",
    "Mon & Wed · 04:00 PM UTC",
    "Tue & Thu · 11:00 AM UTC",
    "Tue & Thu · 06:00 PM UTC",
    "Sat & Sun · 10:00 AM UTC",
];

type BookingSortKey = "bookingRef" | "tutorName" | "date" | "durationMinutes" | "status";

function UserDashboardContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const welcomeLeadRef = searchParams.get("lead");
    const isWelcome = searchParams.get("welcome") === "1";

    const [data, setData] = useState<DashboardResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<"bookings" | "leads">("bookings");
    const [searchQuery, setSearchQuery] = useState("");
    const [sortState, setSortState] = useState<SortState<BookingSortKey>>({
        key: "date",
        direction: "desc",
    });

    const [selectedTutorId, setSelectedTutorId] = useState("");
    const [preferredTimeSlot, setPreferredTimeSlot] = useState(TIME_SLOTS[1]);
    const [course, setCourse] = useState("Tajweed");
    const [saving, setSaving] = useState(false);
    const [saveFeedback, setSaveFeedback] = useState<string | null>(null);

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            try {
                const res = await fetchWithTimeout("/api/dashboard");
                if (res.status === 401) {
                    window.location.assign("/login");
                    return;
                }
                const json = await res.json();
                if (!res.ok) {
                    setErrorMessage(json?.error ?? "Unable to load your dashboard.");
                    return;
                }
                if (json.role === "admin") {
                    window.location.assign("/admin");
                    return;
                }
                setData(json);
                if (json.schedule) {
                    setSelectedTutorId(json.schedule.assignedTutorId ?? "");
                    setPreferredTimeSlot(json.schedule.preferredTimeSlot || TIME_SLOTS[1]);
                    setCourse(json.schedule.course || "Tajweed");
                }
            } catch {
                setErrorMessage("Request timed out while loading your dashboard.");
            } finally {
                setLoading(false);
            }
        };
        void load();
    }, [router]);

    const filteredBookings = useMemo(() => {
        if (!data?.bookings) return [];
        const q = searchQuery.toLowerCase().trim();
        const rows = q
            ? data.bookings.filter(
                  (b) =>
                      (b.tutorName ?? "").toLowerCase().includes(q) ||
                      b.studentName.toLowerCase().includes(q) ||
                      b.course.toLowerCase().includes(q) ||
                      b.bookingRef.toLowerCase().includes(q)
              )
            : data.bookings;

        return [...rows].sort((a, b) =>
            compareValues(a[sortState.key], b[sortState.key], sortState.direction)
        );
    }, [data, searchQuery, sortState]);

    const filteredLeads = useMemo(() => {
        if (!data?.leads) return [];
        const q = searchQuery.toLowerCase().trim();
        if (!q) return data.leads;
        return data.leads.filter(
            (l) =>
                l.fullName.toLowerCase().includes(q) ||
                l.serialNumber.toLowerCase().includes(q) ||
                (l.selectedTutorName ?? "").toLowerCase().includes(q)
        );
    }, [data, searchQuery]);

    const handleSaveSchedule = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setSaveFeedback(null);
        setErrorMessage(null);
        try {
            const res = await fetchWithTimeout("/api/dashboard", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    tutorId: selectedTutorId || undefined,
                    preferredTimeSlot,
                    course,
                }),
            });
            const json = await res.json().catch(() => null);
            if (!res.ok) {
                setErrorMessage(json?.error ?? "Failed to update your tutor and time slot.");
                return;
            }
            setData((prev) => (prev ? { ...prev, schedule: json.schedule } : prev));
            setSaveFeedback("Your selected tutor and class time have been saved.");
        } catch {
            setErrorMessage("Request timed out while updating your selection.");
        } finally {
            setSaving(false);
        }
    };

    const handleLogout = async () => {
        await fetchWithTimeout("/api/auth/logout", { method: "POST" }).catch(() => null);
        window.location.assign("/login");
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-600 font-sans">
                Loading your dashboard...
            </div>
        );
    }

    if (!data) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 font-sans">
                <div className="bg-white rounded-2xl border border-slate-200 p-8 max-w-md w-full text-center space-y-4">
                    <p className="text-rose-600 font-semibold">{errorMessage ?? "Unable to load dashboard."}</p>
                    <Link href="/login" className="inline-block bg-emerald-600 text-white px-6 py-2.5 rounded-xl font-semibold">
                        Return to Login
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
            {/* White & Emerald Green Header matching Home and Admin */}
            <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-2.5">
                        <div className="bg-emerald-600 p-2 rounded-xl text-white shadow-sm shadow-emerald-600/20">
                            <BookOpen size={22} />
                        </div>
                        <span className="text-xl font-bold text-slate-900">Qutor</span>
                        <span className="ml-2 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-0.5 text-xs font-semibold text-emerald-700 capitalize">
                            {data.role} Dashboard
                        </span>
                    </Link>

                    <div className="flex items-center gap-3 sm:gap-4">
                        <Link
                            href="/"
                            className="hidden md:inline-flex items-center rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-emerald-300 hover:text-emerald-700 transition-colors"
                        >
                            Home
                        </Link>
                        {data.role === "student" && (
                            <Link
                                href="/book-trial"
                                className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors shadow-sm shadow-emerald-600/20"
                            >
                                Book Trial Class
                            </Link>
                        )}
                        <div className="text-right hidden sm:block pl-2 border-l border-slate-200">
                            <div className="text-sm font-bold text-slate-900">{data.user.name}</div>
                            <div className="text-xs text-emerald-600 font-medium">{data.user.email}</div>
                        </div>
                        <button
                            type="button"
                            onClick={() => void handleLogout()}
                            className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50/70 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition-colors cursor-pointer"
                        >
                            <LogOut size={14} /> Logout
                        </button>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
                {/* Clean White + Emerald Welcome Banner */}
                <div className="bg-white rounded-3xl border border-emerald-200/70 p-6 sm:p-8 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
                    <div className="absolute right-0 top-0 h-full w-64 bg-gradient-to-l from-emerald-50/90 to-transparent pointer-events-none" />
                    <div className="relative z-10 space-y-1.5">
                        <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700">
                            <Sparkles size={13} />
                            {data.role === "student" ? "Student Learning Workspace" : "Tutor Teaching Workspace"}
                        </div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
                            Assalamu Alaikum, {data.user.name}
                        </h1>
                        <p className="text-slate-600 text-sm max-w-2xl">
                            {data.role === "student"
                                ? "Here is your personal schedule with your selected tutor, class time slot, and booking status."
                                : "Here is your tutor onboarding status, assigned student classes, and teaching hours."}
                        </p>
                    </div>
                    <div className="relative z-10 flex items-center gap-3 shrink-0">
                        <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-bold text-lg shadow-sm shadow-emerald-600/20">
                            {data.user.name.charAt(0).toUpperCase()}
                        </div>
                    </div>
                </div>

                {errorMessage && (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                        {errorMessage}
                    </div>
                )}

                {saveFeedback && (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 flex items-center gap-2">
                        <CheckCircle2 size={16} /> {saveFeedback}
                    </div>
                )}

                {isWelcome && (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 flex items-center gap-2">
                        <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                        <span>
                            Account created and saved!{" "}
                            {welcomeLeadRef ? (
                                <>
                                    Your lead reference is <strong className="font-mono">{welcomeLeadRef}</strong>.
                                </>
                            ) : null}
                        </span>
                    </div>
                )}

                {/* STUDENT ISOLATED VIEW */}
                {data.role === "student" && data.schedule && (
                    <div className="grid lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-6">
                            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                                <div>
                                    <h2 className="text-lg font-bold text-slate-900">
                                        My Selected Tutor &amp; Class Time
                                    </h2>
                                    <p className="text-xs text-slate-500">
                                        Only your selected tutor and scheduled time are shown here.
                                    </p>
                                </div>
                                <StatusChip status={data.schedule.status} />
                            </div>

                            <div className="grid sm:grid-cols-3 gap-4">
                                <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200/80 p-5 space-y-2">
                                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-700">
                                        <GraduationCap size={16} /> Selected Tutor
                                    </div>
                                    <div className="text-lg font-bold text-slate-900">
                                        {data.schedule.assignedTutorName || "Pending Selection"}
                                    </div>
                                    <p className="text-xs text-emerald-700/80">1-on-1 Certified Instructor</p>
                                </div>

                                <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-2">
                                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                                        <Clock size={16} className="text-emerald-600" /> Selected Time
                                    </div>
                                    <div className="text-lg font-bold text-slate-900">
                                        {data.schedule.preferredTimeSlot || "Not Selected"}
                                    </div>
                                    <p className="text-xs text-slate-500">UTC Schedule</p>
                                </div>

                                <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-2">
                                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                                        <BookOpen size={16} className="text-emerald-600" /> Course &amp; Duration
                                    </div>
                                    <div className="text-lg font-bold text-slate-900">
                                        {data.schedule.course}
                                    </div>
                                    <p className="text-xs text-slate-500">{data.schedule.durationMinutes} min per session</p>
                                </div>
                            </div>

                            <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-4 flex flex-wrap items-center justify-between gap-3">
                                <div className="text-xs text-slate-600">
                                    Want to adjust your tutor or try a new class slot? Update your selection on the right or book a new session.
                                </div>
                                <Link
                                    href="/book-trial"
                                    className="rounded-full bg-white border border-emerald-200 px-4 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 transition-colors"
                                >
                                    Schedule Extra Session
                                </Link>
                            </div>
                        </div>

                        <form
                            onSubmit={handleSaveSchedule}
                            className="bg-white rounded-2xl border border-emerald-200/70 p-6 shadow-xs space-y-4"
                        >
                            <div className="border-b border-slate-100 pb-3">
                                <h3 className="text-base font-bold text-slate-900">Change Tutor or Time Slot</h3>
                                <p className="text-xs text-slate-500">Changes update your schedule immediately.</p>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                                    Select Tutor
                                </label>
                                <select
                                    value={selectedTutorId}
                                    onChange={(e) => setSelectedTutorId(e.target.value)}
                                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
                                >
                                    <option value="">Select a Tutor</option>
                                    {(data.availableTutors ?? []).map((t) => (
                                        <option key={t.id} value={String(t.id)}>
                                            {t.name} ({t.country})
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                                    Time Slot
                                </label>
                                <select
                                    value={preferredTimeSlot}
                                    onChange={(e) => setPreferredTimeSlot(e.target.value)}
                                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
                                >
                                    {TIME_SLOTS.map((slot) => (
                                        <option key={slot} value={slot}>
                                            {slot}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                                    Course
                                </label>
                                <select
                                    value={course}
                                    onChange={(e) => setCourse(e.target.value)}
                                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
                                >
                                    <option value="Tajweed">Tajweed</option>
                                    <option value="Hifz">Hifz</option>
                                    <option value="Nazra Quran">Nazra Quran</option>
                                    <option value="Arabic">Arabic</option>
                                    <option value="Islamic Studies">Islamic Studies</option>
                                </select>
                            </div>
                            <button
                                type="submit"
                                disabled={saving}
                                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 rounded-xl transition-colors flex items-center justify-center gap-2 text-sm cursor-pointer disabled:opacity-60 shadow-sm shadow-emerald-600/20"
                            >
                                <Save size={15} /> {saving ? "Saving..." : "Save Selection"}
                            </button>
                        </form>
                    </div>
                )}

                {/* TUTOR ISOLATED VIEW */}
                {data.role === "tutor" && (
                    <div className="space-y-6">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                        Profile Status
                                    </span>
                                    <User size={16} className="text-emerald-600" />
                                </div>
                                <div className="mt-2">
                                    <StatusChip status={data.tutorProfile?.status ?? "Pending Approval"} />
                                </div>
                                <p className="text-xs text-slate-500 mt-2 font-mono">
                                    {data.tutorProfile?.serialNumber ?? "Pending ID"}
                                </p>
                            </div>

                            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                        Brevo Invitation
                                    </span>
                                    <CheckCircle2 size={16} className="text-emerald-600" />
                                </div>
                                <div className="mt-2">
                                    <StatusChip status={data.tutorProfile?.inviteStatus ?? "Not Invited"} />
                                </div>
                                <p className="text-xs text-slate-500 mt-2">Onboarding email status</p>
                            </div>

                            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                        Assigned Students
                                    </span>
                                    <Users size={16} className="text-emerald-600" />
                                </div>
                                <div className="text-3xl font-bold text-slate-900 tabular-nums">
                                    {data.tutorProfile?.students ?? data.bookings.length}
                                </div>
                                <p className="text-xs text-slate-500 mt-1">Active learners</p>
                            </div>

                            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                        My Teaching Hours
                                    </span>
                                    <Clock size={16} className="text-emerald-600" />
                                </div>
                                <div className="text-3xl font-bold text-emerald-700 tabular-nums">
                                    {(data.tutorProfile?.hoursWorked ?? 0).toFixed(1)}h
                                </div>
                                <p className="text-xs text-slate-500 mt-1 inline-flex items-center gap-1">
                                    <Globe size={12} /> {data.tutorProfile?.country ?? "Global"}
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Shared Polished Sessions & Leads Table */}
                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
                    <div className="px-6 pt-5 pb-4 space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <TableSearchBar
                                value={searchQuery}
                                onChange={setSearchQuery}
                                placeholder={
                                    data.role === "student"
                                        ? "Search your sessions by tutor, course, or reference..."
                                        : "Search your classes by student, course, or reference..."
                                }
                            />
                            <div className="text-xs font-medium text-slate-500 tabular-nums">
                                {activeTab === "bookings"
                                    ? `${filteredBookings.length} session(s)`
                                    : `${filteredLeads.length} lead(s)`}
                            </div>
                        </div>

                        <UnderlineTabs
                            tabs={[
                                {
                                    id: "bookings" as const,
                                    label: data.role === "student" ? "My Scheduled Sessions" : "Assigned Student Sessions",
                                    count: data.bookings.length,
                                },
                                {
                                    id: "leads" as const,
                                    label: "My Submitted Leads",
                                    count: data.leads.length,
                                },
                            ]}
                            activeTab={activeTab}
                            onChange={setActiveTab}
                        />
                    </div>

                    <div className="overflow-x-auto">
                        {activeTab === "bookings" ? (
                            <table className="w-full text-left border-collapse">
                                <thead className="bg-slate-100/80 border-b border-slate-200">
                                    <tr>
                                        <th className="py-4 pl-6 pr-4">
                                            <SortableHeader
                                                label={data.role === "student" ? "Tutor" : "Student"}
                                                active={sortState.key === "tutorName"}
                                                direction={sortState.direction}
                                                onClick={() => setSortState((s) => toggleSortState(s, "tutorName"))}
                                            />
                                        </th>
                                        <th className="py-4 px-4 text-xs font-semibold uppercase tracking-wider text-slate-600">
                                            Course
                                        </th>
                                        <th className="py-4 px-4">
                                            <SortableHeader
                                                label="Date & Time"
                                                active={sortState.key === "date"}
                                                direction={sortState.direction}
                                                onClick={() => setSortState((s) => toggleSortState(s, "date"))}
                                            />
                                        </th>
                                        <th className="py-4 px-4 text-right">
                                            <SortableHeader
                                                label="Minutes"
                                                align="right"
                                                active={sortState.key === "durationMinutes"}
                                                direction={sortState.direction}
                                                onClick={() => setSortState((s) => toggleSortState(s, "durationMinutes"))}
                                            />
                                        </th>
                                        <th className="py-4 pl-4 pr-6">
                                            <SortableHeader
                                                label="Status"
                                                active={sortState.key === "status"}
                                                direction={sortState.direction}
                                                onClick={() => setSortState((s) => toggleSortState(s, "status"))}
                                            />
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 text-sm">
                                    {filteredBookings.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="py-12 text-center text-slate-500">
                                                {data.role === "student"
                                                    ? "No scheduled sessions yet. Use Book Trial Class to pick your tutor and time."
                                                    : "No student sessions assigned to you yet."}
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredBookings.map((booking) => (
                                            <tr key={booking.id} className="hover:bg-emerald-50/30 transition-colors">
                                                <td className="py-5 pl-6 pr-4">
                                                    <div className="font-bold text-slate-900">
                                                        {data.role === "student"
                                                            ? booking.tutorName || "Assigned Tutor"
                                                            : booking.studentName}
                                                    </div>
                                                    <div className="text-xs text-slate-500 font-mono">
                                                        {booking.bookingRef}
                                                    </div>
                                                </td>
                                                <td className="py-5 px-4 text-slate-700 font-medium">{booking.course}</td>
                                                <td className="py-5 px-4 text-slate-600 text-xs whitespace-nowrap">
                                                    <span className="inline-flex items-center gap-1.5">
                                                        <Calendar size={14} className="text-emerald-600" />
                                                        {formatAbbreviatedDate(booking.date)} · {booking.time}
                                                    </span>
                                                </td>
                                                <td className="py-5 px-4 text-right font-semibold text-slate-800 tabular-nums">
                                                    {booking.durationMinutes}
                                                </td>
                                                <td className="py-5 pl-4 pr-6">
                                                    <StatusChip status={booking.status} />
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        ) : (
                            <table className="w-full text-left border-collapse">
                                <thead className="bg-slate-100/80 border-b border-slate-200">
                                    <tr>
                                        <th className="py-4 pl-6 pr-4 text-xs font-semibold uppercase tracking-wider text-slate-600">
                                            Lead
                                        </th>
                                        <th className="py-4 px-4 text-xs font-semibold uppercase tracking-wider text-slate-600">
                                            Confirmed Role
                                        </th>
                                        <th className="py-4 px-4 text-xs font-semibold uppercase tracking-wider text-slate-600">
                                            Selected Tutor &amp; Time
                                        </th>
                                        <th className="py-4 px-4 text-xs font-semibold uppercase tracking-wider text-slate-600">
                                            Submitted
                                        </th>
                                        <th className="py-4 pl-4 pr-6 text-xs font-semibold uppercase tracking-wider text-slate-600">
                                            Status
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 text-sm">
                                    {filteredLeads.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="py-12 text-center text-slate-500">
                                                No lead submissions found for your account.
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredLeads.map((lead) => (
                                            <tr key={lead.id} className="hover:bg-emerald-50/30 transition-colors">
                                                <td className="py-5 pl-6 pr-4">
                                                    <div className="font-bold text-slate-900">{lead.fullName}</div>
                                                    <div className="text-xs text-slate-500 font-mono">{lead.serialNumber}</div>
                                                </td>
                                                <td className="py-5 px-4">
                                                    <StatusChip status={lead.submittedRole} />
                                                </td>
                                                <td className="py-5 px-4 text-slate-600 text-xs">
                                                    {lead.selectedTutorName || "—"} · {lead.preferredTime || "—"}
                                                </td>
                                                <td className="py-5 px-4 text-slate-600 text-xs whitespace-nowrap">
                                                    {formatAbbreviatedDate(lead.createdAt)}
                                                </td>
                                                <td className="py-5 pl-4 pr-6">
                                                    <StatusChip status={lead.status} />
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}

export function UserDashboardClient() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-600">Loading your dashboard...</div>}>
            <UserDashboardContent />
        </Suspense>
    );
}
