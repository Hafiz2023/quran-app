"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CalendarCheck, CheckCircle2, RefreshCw, Search } from "lucide-react";
import { StatusChip } from "@/components/admin/StatusChip";
import { fetchWithTimeout } from "@/lib/http/fetchWithTimeout";
import type { BookingRecord } from "@/lib/services/communicationService";
import type { ReplacementHistoryRecord } from "@/lib/services/replacementService";
import { formatAbbreviatedDate } from "@/lib/utils/formatDate";

export default function AdminBookingsPage() {
    const [bookings, setBookings] = useState<BookingRecord[]>([]);
    const [replacements, setReplacements] = useState<ReplacementHistoryRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState("All");
    const [search, setSearch] = useState("");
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

    const visibleBookings = useMemo(() => {
        return bookings.filter((b) => {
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
    }, [bookings, statusFilter, search]);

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

            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                    <Search size={16} className="absolute left-3 top-3 text-slate-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search by booking ref, student, tutor, or course..."
                        className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                    />
                </div>
                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                >
                    <option value="All">All Statuses ({bookings.length})</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Completed">Completed</option>
                    <option value="Student Absent">Student Absent</option>
                    <option value="Tutor Absent">Tutor Absent</option>
                    <option value="Needs Reschedule">Needs Reschedule</option>
                    <option value="Cancelled">Cancelled</option>
                </select>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                        <thead className="bg-slate-100/80 dark:bg-slate-800 text-xs uppercase text-slate-600 dark:text-slate-300">
                            <tr>
                                <th className="py-3.5 pl-6 pr-4">Booking</th>
                                <th className="py-3.5 px-4">Student</th>
                                <th className="py-3.5 px-4">Tutor</th>
                                <th className="py-3.5 px-4">Date &amp; Time</th>
                                <th className="py-3.5 px-4">Status</th>
                                <th className="py-3.5 pl-4 pr-6 text-right">Controls</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {visibleBookings.map((b) => (
                                <tr key={b.id}>
                                    <td className="py-4 pl-6 pr-4">
                                        <div className="font-mono font-bold text-xs">{b.bookingRef}</div>
                                        <div className="text-xs text-slate-500">{b.course}</div>
                                    </td>
                                    <td className="py-4 px-4">
                                        <div className="font-semibold">{b.studentName}</div>
                                        <div className="text-xs text-slate-500">{b.email}</div>
                                    </td>
                                    <td className="py-4 px-4 text-xs">
                                        <div className="font-semibold">{b.tutorName || "Unassigned"}</div>
                                        {b.originalTutorName && (
                                            <div className="text-amber-600">Replaced: {b.originalTutorName}</div>
                                        )}
                                    </td>
                                    <td className="py-4 px-4 text-xs whitespace-nowrap">
                                        {b.date} · {b.time} ({b.durationMinutes}m)
                                    </td>
                                    <td className="py-4 px-4">
                                        <StatusChip status={b.status} />
                                    </td>
                                    <td className="py-4 pl-4 pr-6 text-right whitespace-nowrap">
                                        <div className="inline-flex flex-wrap gap-1.5 justify-end">
                                            <button
                                                type="button"
                                                disabled={busyId === b.id}
                                                onClick={() => void handleMarkAttendance(b.id, "Completed")}
                                                className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 cursor-pointer"
                                            >
                                                Complete
                                            </button>
                                            <button
                                                type="button"
                                                disabled={busyId === b.id}
                                                onClick={() => void handleMarkAttendance(b.id, "Tutor Absent")}
                                                className="px-2.5 py-1 rounded-lg border border-rose-200 text-rose-600 text-xs font-bold hover:bg-rose-50 cursor-pointer"
                                            >
                                                Tutor Absent
                                            </button>
                                            <button
                                                type="button"
                                                disabled={busyId === b.id}
                                                onClick={() => void handleSmartReplace(b.id)}
                                                className="px-2.5 py-1 rounded-lg border border-amber-300 text-amber-700 dark:text-amber-300 text-xs font-bold hover:bg-amber-50 cursor-pointer"
                                            >
                                                Auto-Replace
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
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
