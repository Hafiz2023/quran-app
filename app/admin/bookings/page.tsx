"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CalendarCheck, CheckCircle2, RefreshCw, UserX } from "lucide-react";
import { SortableHeader } from "@/components/admin/SortableHeader";
import { StatusChip } from "@/components/admin/StatusChip";
import { TableSearchBar } from "@/components/admin/TableSearchBar";
import { UnderlineTabs } from "@/components/admin/UnderlineTabs";
import { fetchWithTimeout } from "@/lib/http/fetchWithTimeout";
import type { BookingRecord } from "@/lib/services/communicationService";
import type { ReplacementHistoryRecord } from "@/lib/services/replacementService";
import { formatAbbreviatedDate } from "@/lib/utils/formatDate";
import { compareValues, toggleSortState, type SortState } from "@/lib/utils/tableSort";

type BookingStatusTab =
    | "All"
    | "Confirmed"
    | "Completed"
    | "Student Absent"
    | "Tutor Absent"
    | "Needs Reschedule"
    | "Cancelled";
type BookingSortKey = "studentName" | "date" | "status" | "durationMinutes";

export default function AdminBookingsPage() {
    const [bookings, setBookings] = useState<BookingRecord[]>([]);
    const [replacements, setReplacements] = useState<ReplacementHistoryRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState<BookingStatusTab>("All");
    const [search, setSearch] = useState("");
    const [sortState, setSortState] = useState<SortState<BookingSortKey>>({
        key: "date",
        direction: "desc",
    });
    const [feedback, setFeedback] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [busyId, setBusyId] = useState<number | null>(null);

    const loadAll = useCallback(async () => {
        setLoading(true);
        try {
            const [bRes, rRes] = await Promise.all([
                fetchWithTimeout("/api/bookings"),
                fetchWithTimeout("/api/replacements"),
            ]);
            if (bRes.ok) {
                const list = await bRes.json();
                setBookings(Array.isArray(list) ? list : []);
            }
            if (rRes.ok) {
                const rJson = await rRes.json();
                setReplacements(Array.isArray(rJson.replacements) ? rJson.replacements : []);
            }
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadAll();
    }, [loadAll]);

    const bookingTabs = useMemo(
        () => [
            { id: "All" as const, label: "All Bookings", count: bookings.length },
            {
                id: "Confirmed" as const,
                label: "Confirmed",
                count: bookings.filter((b) => b.status === "Confirmed").length,
            },
            {
                id: "Completed" as const,
                label: "Completed",
                count: bookings.filter((b) => b.status === "Completed").length,
            },
            {
                id: "Student Absent" as const,
                label: "Student Absent",
                count: bookings.filter((b) => b.status === "Student Absent").length,
            },
            {
                id: "Tutor Absent" as const,
                label: "Tutor Absent",
                count: bookings.filter((b) => b.status === "Tutor Absent").length,
            },
            {
                id: "Needs Reschedule" as const,
                label: "Needs Reschedule",
                count: bookings.filter((b) => b.status === "Needs Reschedule").length,
            },
            {
                id: "Cancelled" as const,
                label: "Cancelled",
                count: bookings.filter((b) => b.status === "Cancelled").length,
            },
        ],
        [bookings]
    );

    const visibleBookings = useMemo(() => {
        const filtered = bookings.filter((b) => {
            if (statusFilter !== "All" && b.status !== statusFilter) return false;
            if (search.trim()) {
                const q = search.toLowerCase().trim();
                return (
                    b.studentName.toLowerCase().includes(q) ||
                    b.email.toLowerCase().includes(q) ||
                    (b.tutorName ?? "").toLowerCase().includes(q) ||
                    b.bookingRef.toLowerCase().includes(q) ||
                    b.course.toLowerCase().includes(q)
                );
            }
            return true;
        });
        return [...filtered].sort((a, b) =>
            compareValues(a[sortState.key], b[sortState.key], sortState.direction)
        );
    }, [bookings, statusFilter, search, sortState]);

    const handleMarkAttendance = async (
        bookingId: number,
        status: "Completed" | "Student Absent" | "Tutor Absent" | "Cancelled"
    ) => {
        setBusyId(bookingId);
        setError(null);
        setFeedback(null);
        try {
            const res = await fetchWithTimeout(`/api/bookings/${bookingId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action: "attendance", status }),
            });
            const json = await res.json().catch(() => null);
            if (!res.ok) {
                setError(json?.error ?? "Failed to update booking attendance.");
                return;
            }
            setFeedback(`Booking updated to ${status}.`);
            await loadAll();
        } finally {
            setBusyId(null);
        }
    };

    const handleSmartReplace = async (bookingId: number) => {
        setBusyId(bookingId);
        setError(null);
        setFeedback(null);
        try {
            const res = await fetchWithTimeout(`/api/bookings/${bookingId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    action: "replace",
                    reason: "Admin triggered smart tutor replacement",
                }),
            });
            const json = await res.json().catch(() => null);
            if (!res.ok) {
                setError(json?.error ?? "Failed to trigger replacement.");
                return;
            }
            setFeedback(
                json.outcome === "Replaced"
                    ? `Replaced with ${json.replacementTutor?.name}. Student credits preserved.`
                    : "No suitable tutor free in slot — marked Needs Reschedule with credits preserved."
            );
            await loadAll();
        } finally {
            setBusyId(null);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap justify-between items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold flex items-center gap-2">
                        <CalendarCheck className="text-emerald-600" /> Bookings, Attendance &amp; Smart Replacements
                    </h1>
                    <p className="text-sm text-slate-500">
                        Verify class completion, prevent double booking, and trigger automatic tutor replacement.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={() => void loadAll()}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2 text-xs font-bold cursor-pointer"
                >
                    <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Refresh
                </button>
            </div>

            {error && <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
            {feedback && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 flex items-center gap-2">
                    <CheckCircle2 size={16} /> {feedback}
                </div>
            )}

            <div className="space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <TableSearchBar
                        value={search}
                        onChange={setSearch}
                        placeholder="Search booking ref, student, tutor, or course..."
                    />
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                        Showing <span className="font-semibold text-slate-800 dark:text-slate-200">{visibleBookings.length}</span> of{" "}
                        <span className="font-semibold text-slate-800 dark:text-slate-200">{bookings.length}</span> bookings
                    </div>
                </div>
                <UnderlineTabs
                    tabs={bookingTabs}
                    activeTab={statusFilter}
                    onChange={setStatusFilter}
                />
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                        <thead className="bg-slate-100/80 dark:bg-slate-800/80 border-b border-border text-xs uppercase text-slate-600 dark:text-slate-300">
                            <tr>
                                <th className="py-4 pl-6 pr-4">Booking</th>
                                <th className="py-4 px-4">
                                    <SortableHeader
                                        label="Student"
                                        active={sortState.key === "studentName"}
                                        direction={sortState.direction}
                                        onClick={() => setSortState((s) => toggleSortState(s, "studentName"))}
                                    />
                                </th>
                                <th className="py-4 px-4">Tutor</th>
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
                                        label="Duration"
                                        align="right"
                                        active={sortState.key === "durationMinutes"}
                                        direction={sortState.direction}
                                        onClick={() => setSortState((s) => toggleSortState(s, "durationMinutes"))}
                                    />
                                </th>
                                <th className="py-4 px-4">
                                    <SortableHeader
                                        label="Status"
                                        active={sortState.key === "status"}
                                        direction={sortState.direction}
                                        onClick={() => setSortState((s) => toggleSortState(s, "status"))}
                                    />
                                </th>
                                <th className="py-4 pl-4 pr-6 text-right">Controls</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {visibleBookings.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="py-10 text-center text-slate-500">
                                        No bookings match the current filter.
                                    </td>
                                </tr>
                            ) : (
                                visibleBookings.map((b) => (
                                    <tr key={b.id} className="hover:bg-emerald-50/35 dark:hover:bg-slate-800/40 transition-colors">
                                        <td className="py-5 pl-6 pr-4">
                                            <div className="font-mono font-bold text-xs text-slate-900 dark:text-white">{b.bookingRef}</div>
                                            <div className="text-xs text-slate-500">{b.course}</div>
                                        </td>
                                        <td className="py-5 px-4">
                                            <div className="font-bold text-slate-900 dark:text-white">{b.studentName}</div>
                                            <div className="text-xs text-slate-500">{b.email}</div>
                                        </td>
                                        <td className="py-5 px-4 text-xs">
                                            <div className="font-semibold text-slate-800 dark:text-slate-200">{b.tutorName || "Unassigned"}</div>
                                            {b.originalTutorName && (
                                                <div className="text-amber-600">Replaced: {b.originalTutorName}</div>
                                            )}
                                        </td>
                                        <td className="py-5 px-4 text-xs whitespace-nowrap text-slate-600 dark:text-slate-300">
                                            {formatAbbreviatedDate(b.date)} · {b.time}
                                        </td>
                                        <td className="py-5 px-4 text-right font-semibold tabular-nums text-xs">
                                            {b.durationMinutes}m
                                        </td>
                                        <td className="py-5 px-4">
                                            <StatusChip status={b.status} />
                                        </td>
                                        <td className="py-5 pl-4 pr-6 text-right whitespace-nowrap">
                                            <div className="inline-flex items-center gap-1 justify-end">
                                                <button
                                                    type="button"
                                                    disabled={busyId === b.id}
                                                    onClick={() => void handleMarkAttendance(b.id, "Completed")}
                                                    title="Mark Completed"
                                                    aria-label={`Mark ${b.bookingRef} completed`}
                                                    className="p-2 rounded-lg text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 transition-colors cursor-pointer disabled:opacity-50"
                                                >
                                                    <CheckCircle2 size={17} />
                                                </button>
                                                <button
                                                    type="button"
                                                    disabled={busyId === b.id}
                                                    onClick={() => void handleMarkAttendance(b.id, "Tutor Absent")}
                                                    title="Mark Tutor Absent"
                                                    aria-label={`Mark tutor absent for ${b.bookingRef}`}
                                                    className="p-2 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors cursor-pointer disabled:opacity-50"
                                                >
                                                    <UserX size={17} />
                                                </button>
                                                <button
                                                    type="button"
                                                    disabled={busyId === b.id}
                                                    onClick={() => void handleSmartReplace(b.id)}
                                                    title="Auto-Replace Tutor"
                                                    aria-label={`Auto-replace tutor for ${b.bookingRef}`}
                                                    className="p-2 rounded-lg text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/50 transition-colors cursor-pointer disabled:opacity-50"
                                                >
                                                    <RefreshCw size={17} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Replacement History */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-xs">
                <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800">
                    <h2 className="text-lg font-bold">Smart Tutor Replacement History</h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                        <thead className="bg-slate-100/80 dark:bg-slate-800 text-xs uppercase text-slate-600 dark:text-slate-300">
                            <tr>
                                <th className="py-3 pl-6 pr-4">Booking</th>
                                <th className="py-3 px-4">Student &amp; Level</th>
                                <th className="py-3 px-4">Original → Replacement</th>
                                <th className="py-3 px-4">Reason</th>
                                <th className="py-3 px-4">Outcome</th>
                                <th className="py-3 pl-4 pr-6">Date</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                            {replacements.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="py-8 text-center text-slate-500">
                                        No replacement events logged yet.
                                    </td>
                                </tr>
                            ) : (
                                replacements.map((r) => (
                                    <tr key={r.id}>
                                        <td className="py-3 pl-6 pr-4 font-mono font-bold">{r.bookingRef}</td>
                                        <td className="py-3 px-4">
                                            {r.studentName} ({r.course} · {r.studentLevel})
                                        </td>
                                        <td className="py-3 px-4">
                                            {r.originalTutorName} →{" "}
                                            <strong className="text-emerald-700 dark:text-emerald-400">
                                                {r.replacementTutorName ?? "Needs Reschedule"}
                                            </strong>
                                        </td>
                                        <td className="py-3 px-4">{r.reason}</td>
                                        <td className="py-3 px-4">
                                            <StatusChip status={r.outcome === "Replaced" ? "Confirmed" : "Needs Reschedule"} />
                                        </td>
                                        <td className="py-3 pl-4 pr-6">{formatAbbreviatedDate(r.createdAt)}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
