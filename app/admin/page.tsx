"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
    AlertTriangle,
    BookOpen,
    Calendar,
    CheckCircle2,
    Clock,
    DollarSign,
    Eye,
    Inbox,
    PlusCircle,
    RefreshCw,
    Users,
} from "lucide-react";
import { SortableHeader } from "@/components/admin/SortableHeader";
import { StatusChip } from "@/components/admin/StatusChip";
import { TableSearchBar } from "@/components/admin/TableSearchBar";
import { UnderlineTabs } from "@/components/admin/UnderlineTabs";
import { fetchWithTimeout } from "@/lib/http/fetchWithTimeout";
import type { AdminFinanceOverview } from "@/lib/services/financeService";
import type { LeadRecord } from "@/lib/services/leadService";
import { formatAbbreviatedDate } from "@/lib/utils/formatDate";
import { compareValues, toggleSortState, type SortState } from "@/lib/utils/tableSort";

type FeeFilterTab = "All" | "Paid" | "Unpaid";
type FeeSortKey = "name" | "course" | "joinDate" | "feeAmount" | "feeStatus";
type SalarySortKey = "name" | "hourlyRate" | "hoursWorked" | "totalSalary" | "inviteStatus";

export default function AdminDashboard() {
    const [overview, setOverview] = useState<AdminFinanceOverview | null>(null);
    const [recentLeads, setRecentLeads] = useState<LeadRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [busyId, setBusyId] = useState<string | null>(null);

    const [feeTab, setFeeTab] = useState<FeeFilterTab>("All");
    const [feeSearch, setFeeSearch] = useState("");
    const [feeSort, setFeeSort] = useState<SortState<FeeSortKey>>({
        key: "feeStatus",
        direction: "desc",
    });

    const [salarySort, setSalarySort] = useState<SortState<SalarySortKey>>({
        key: "totalSalary",
        direction: "desc",
    });

    const loadDashboard = async () => {
        setLoading(true);
        setErrorMessage(null);
        try {
            const [analyticsRes, leadsRes] = await Promise.all([
                fetchWithTimeout("/api/admin/analytics"),
                fetchWithTimeout("/api/leads?limit=5"),
            ]);

            if (!analyticsRes.ok) {
                const err = await analyticsRes.json().catch(() => null);
                setErrorMessage(err?.error ?? "Unable to load admin analytics.");
                return;
            }
            const analyticsData: AdminFinanceOverview = await analyticsRes.json();
            setOverview(analyticsData);

            if (leadsRes.ok) {
                const leadsPage = await leadsRes.json();
                setRecentLeads(Array.isArray(leadsPage?.items) ? leadsPage.items : []);
            }
        } catch {
            setErrorMessage("Request timed out while loading admin dashboard.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        void loadDashboard();
    }, []);

    const filteredStudentFees = useMemo(() => {
        if (!overview) return [];
        let rows = overview.studentFees;
        if (feeTab !== "All") {
            rows = rows.filter((r) => r.feeStatus === feeTab);
        }
        if (feeSearch.trim()) {
            const q = feeSearch.toLowerCase().trim();
            rows = rows.filter(
                (r) =>
                    r.name.toLowerCase().includes(q) ||
                    r.email.toLowerCase().includes(q) ||
                    r.serialNumber.toLowerCase().includes(q) ||
                    r.course.toLowerCase().includes(q)
            );
        }
        return [...rows].sort((a, b) =>
            compareValues(a[feeSort.key], b[feeSort.key], feeSort.direction)
        );
    }, [overview, feeTab, feeSearch, feeSort]);

    const sortedTutorSalaries = useMemo(() => {
        if (!overview) return [];
        return [...overview.tutorSalaries].sort((a, b) =>
            compareValues(a[salarySort.key], b[salarySort.key], salarySort.direction)
        );
    }, [overview, salarySort]);

    const maxTutorSalary = useMemo(() => {
        if (!overview || overview.tutorSalaries.length === 0) return 1;
        return Math.max(1, ...overview.tutorSalaries.map((t) => t.totalSalary));
    }, [overview]);

    const toggleStudentFee = async (studentId: number, currentStatus: "Paid" | "Unpaid") => {
        const nextStatus = currentStatus === "Paid" ? "Unpaid" : "Paid";
        setBusyId(`fee-${studentId}`);
        setErrorMessage(null);
        try {
            const res = await fetchWithTimeout("/api/admin/analytics", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    type: "student_fee",
                    studentId: String(studentId),
                    feeStatus: nextStatus,
                }),
            });
            if (!res.ok) {
                const err = await res.json().catch(() => null);
                setErrorMessage(err?.error ?? "Failed to update fee status.");
                return;
            }
            await loadDashboard();
        } catch {
            setErrorMessage("Request timed out while updating student fee.");
        } finally {
            setBusyId(null);
        }
    };

    const addTutorHour = async (tutorId: number) => {
        setBusyId(`tutor-${tutorId}`);
        setErrorMessage(null);
        try {
            const res = await fetchWithTimeout("/api/admin/analytics", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    type: "tutor_payout",
                    tutorId: String(tutorId),
                    addHours: 1,
                }),
            });
            if (!res.ok) {
                const err = await res.json().catch(() => null);
                setErrorMessage(err?.error ?? "Failed to log tutor hour.");
                return;
            }
            await loadDashboard();
        } catch {
            setErrorMessage("Request timed out while logging tutor hours.");
        } finally {
            setBusyId(null);
        }
    };

    const feeTabs = overview
        ? [
              { id: "All" as const, label: "All Students", count: overview.feeSummary.totalStudents },
              { id: "Paid" as const, label: "Fee Paid", count: overview.feeSummary.paidCount },
              { id: "Unpaid" as const, label: "Fee Unpaid", count: overview.feeSummary.unpaidCount },
          ]
        : [
              { id: "All" as const, label: "All Students", count: 0 },
              { id: "Paid" as const, label: "Fee Paid", count: 0 },
              { id: "Unpaid" as const, label: "Fee Unpaid", count: 0 },
          ];

    return (
        <div className="space-y-8">
            <div className="flex flex-wrap justify-between items-end gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Admin Overview &amp; Finance</h1>
                    <p className="text-sm text-slate-500">
                        Admin-only fee collection chart, hourly tutor salary breakdown, and incoming leads.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={() => void loadDashboard()}
                    className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                    <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Refresh
                </button>
            </div>

            {errorMessage && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                    {errorMessage}
                </div>
            )}

            {/* Top KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-2xl shadow-xs border border-slate-200/80">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                            Collected Fees (Paid)
                        </span>
                        <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                            <DollarSign size={20} />
                        </div>
                    </div>
                    <div className="text-3xl font-bold text-slate-900 tabular-nums">
                        ${(overview?.feeSummary.paidTotal ?? 0).toLocaleString()}
                    </div>
                    <p className="text-xs text-emerald-700 font-medium mt-1 tabular-nums">
                        {overview?.feeSummary.paidCount ?? 0} student(s) paid · {overview?.feeSummary.collectionRatePercent ?? 0}% rate
                    </p>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-xs border border-slate-200/80">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                            Pending Fees (Unpaid)
                        </span>
                        <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                            <Users size={20} />
                        </div>
                    </div>
                    <div className="text-3xl font-bold text-slate-900 tabular-nums">
                        ${(overview?.feeSummary.unpaidTotal ?? 0).toLocaleString()}
                    </div>
                    <p className="text-xs text-rose-700 font-medium mt-1 tabular-nums">
                        {overview?.feeSummary.unpaidCount ?? 0} student(s) unpaid
                    </p>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-xs border border-slate-200/80">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                            Tutor Salary Due
                        </span>
                        <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                            <BookOpen size={20} />
                        </div>
                    </div>
                    <div className="text-3xl font-bold text-slate-900 tabular-nums">
                        ${(overview?.tutorSalarySummary.totalSalaryDue ?? 0).toLocaleString()}
                    </div>
                    <p className="text-xs text-slate-500 font-medium mt-1 tabular-nums">
                        {overview?.tutorSalarySummary.totalHours ?? 0} total hours across {overview?.tutorSalarySummary.totalTutors ?? 0} tutors
                    </p>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-xs border border-slate-200/80">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                            Active Leads &amp; DLQ
                        </span>
                        <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                            <Inbox size={20} />
                        </div>
                    </div>
                    <div className="text-3xl font-bold text-slate-900 tabular-nums">
                        {overview?.leadsCount ?? 0}
                    </div>
                    <p className="text-xs text-slate-500 font-medium mt-1">
                        {overview?.dlqPendingCount ? (
                            <span className="text-rose-600 font-semibold">
                                {overview.dlqPendingCount} failed email(s) in DLQ
                            </span>
                        ) : (
                            "Brevo email queue healthy"
                        )}
                    </p>
                </div>
            </div>

            {/* Admin-Only Visual Charts: Student Fee Paid/Unpaid + Tutor Salary per Hour */}
            <div className="grid lg:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-2xl shadow-xs border border-slate-200/80 space-y-5">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-lg font-bold text-slate-900">Student Fee Chart (Paid vs Unpaid)</h2>
                            <p className="text-xs text-slate-500">Admin-only breakdown of received vs pending student tuition.</p>
                        </div>
                        <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-700 tabular-nums">
                            {overview?.feeSummary.collectionRatePercent ?? 0}% Collected
                        </span>
                    </div>

                    <div className="space-y-3">
                        <div className="h-5 w-full rounded-full bg-rose-100 overflow-hidden flex">
                            <div
                                className="bg-emerald-600 h-full transition-all duration-500"
                                style={{ width: `${overview?.feeSummary.collectionRatePercent ?? 0}%` }}
                            />
                        </div>
                        <div className="flex justify-between text-xs font-semibold">
                            <span className="text-emerald-700 tabular-nums">
                                Paid: ${(overview?.feeSummary.paidTotal ?? 0).toLocaleString()} ({overview?.feeSummary.paidCount ?? 0} students)
                            </span>
                            <span className="text-rose-700 tabular-nums">
                                Unpaid: ${(overview?.feeSummary.unpaidTotal ?? 0).toLocaleString()} ({overview?.feeSummary.unpaidCount ?? 0} students)
                            </span>
                        </div>
                    </div>

                    <div className="pt-2 space-y-2.5 max-h-56 overflow-y-auto pr-1">
                        {(overview?.studentFees ?? []).map((student) => (
                            <div key={student.id} className="flex items-center justify-between gap-3 text-sm">
                                <div className="min-w-0">
                                    <span className="font-bold text-slate-900 truncate block">{student.name}</span>
                                    <span className="text-xs text-slate-500">{student.course}</span>
                                </div>
                                <div className="flex items-center gap-3 shrink-0">
                                    <span className="font-semibold tabular-nums text-slate-800">
                                        ${student.feeAmount.toFixed(2)}
                                    </span>
                                    <StatusChip status={student.feeStatus} />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-xs border border-slate-200/80 space-y-5">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-lg font-bold text-slate-900">Tutor Salary Chart (Per Hour / Time)</h2>
                            <p className="text-xs text-slate-500">Admin-only payout calculation: hourly rate × logged teaching hours.</p>
                        </div>
                        <Clock size={18} className="text-emerald-600" />
                    </div>

                    <div className="space-y-4">
                        {(overview?.tutorSalaries ?? []).map((tutor) => {
                            const widthPct = Math.max(8, Math.round((tutor.totalSalary / maxTutorSalary) * 100));
                            return (
                                <div key={tutor.id} className="space-y-1.5">
                                    <div className="flex justify-between text-xs">
                                        <span className="font-bold text-slate-900">{tutor.name}</span>
                                        <span className="text-slate-600 font-semibold tabular-nums">
                                            ${tutor.hourlyRate}/hr × {tutor.hoursWorked}h ={" "}
                                            <strong className="text-emerald-700">${tutor.totalSalary.toFixed(2)}</strong>
                                        </span>
                                    </div>
                                    <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
                                        <div
                                            className="h-full rounded-full  from-emerald-600 to-teal-500 transition-all duration-500"
                                            style={{ width: `${widthPct}%` }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                        {(overview?.tutorSalaries ?? []).length === 0 && (
                            <p className="text-sm text-slate-500 py-8 text-center">No tutor payout records yet.</p>
                        )}
                    </div>
                </div>
            </div>

            {/* Student Fee Status Table */}
            <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 overflow-hidden">
                <div className="px-6 pt-6 pb-4 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <h2 className="text-lg font-bold text-slate-900">Student Fee Ledger</h2>
                            <p className="text-xs text-slate-500">Track paid vs unpaid tuition and toggle payment status.</p>
                        </div>
                        <TableSearchBar
                            value={feeSearch}
                            onChange={setFeeSearch}
                            placeholder="Search student fee by name, email, course, or serial..."
                            className="max-w-md"
                        />
                    </div>
                    <UnderlineTabs tabs={feeTabs} activeTab={feeTab} onChange={setFeeTab} />
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-slate-100/80 border-b border-slate-200">
                            <tr>
                                <th className="py-4 pl-6 pr-4">
                                    <SortableHeader
                                        label="Student"
                                        active={feeSort.key === "name"}
                                        direction={feeSort.direction}
                                        onClick={() => setFeeSort((s) => toggleSortState(s, "name"))}
                                    />
                                </th>
                                <th className="py-4 px-4">
                                    <SortableHeader
                                        label="Course"
                                        active={feeSort.key === "course"}
                                        direction={feeSort.direction}
                                        onClick={() => setFeeSort((s) => toggleSortState(s, "course"))}
                                    />
                                </th>
                                <th className="py-4 px-4">
                                    <SortableHeader
                                        label="Joined"
                                        active={feeSort.key === "joinDate"}
                                        direction={feeSort.direction}
                                        onClick={() => setFeeSort((s) => toggleSortState(s, "joinDate"))}
                                    />
                                </th>
                                <th className="py-4 px-4 text-right">
                                    <SortableHeader
                                        label="Fee Amount"
                                        align="right"
                                        active={feeSort.key === "feeAmount"}
                                        direction={feeSort.direction}
                                        onClick={() => setFeeSort((s) => toggleSortState(s, "feeAmount"))}
                                    />
                                </th>
                                <th className="py-4 px-4">
                                    <SortableHeader
                                        label="Fee Status"
                                        active={feeSort.key === "feeStatus"}
                                        direction={feeSort.direction}
                                        onClick={() => setFeeSort((s) => toggleSortState(s, "feeStatus"))}
                                    />
                                </th>
                                <th className="py-4 pl-4 pr-6 text-right text-xs font-semibold uppercase tracking-wider text-slate-600">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-sm">
                            {filteredStudentFees.map((student) => (
                                <tr key={student.id} className="hover:bg-slate-50/70 transition-colors">
                                    <td className="py-5 pl-6 pr-4">
                                        <div className="font-bold text-slate-900">{student.name}</div>
                                        <div className="text-xs text-slate-500">{student.email}</div>
                                    </td>
                                    <td className="py-5 px-4 text-slate-700 font-medium">{student.course}</td>
                                    <td className="py-5 px-4 text-slate-500 text-xs whitespace-nowrap">
                                        <span className="inline-flex items-center gap-1.5">
                                            <Calendar size={14} className="text-slate-400" />
                                            {formatAbbreviatedDate(student.joinDate)}
                                        </span>
                                    </td>
                                    <td className="py-5 px-4 text-right font-semibold text-slate-900 tabular-nums">
                                        ${student.feeAmount.toFixed(2)}
                                    </td>
                                    <td className="py-5 px-4">
                                        <StatusChip status={student.feeStatus} />
                                    </td>
                                    <td className="py-5 pl-4 pr-6 text-right">
                                        <div className="inline-flex items-center gap-1">
                                            <button
                                                type="button"
                                                disabled={busyId === `fee-${student.id}`}
                                                onClick={() => void toggleStudentFee(student.id, student.feeStatus)}
                                                className="p-2 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 transition-colors cursor-pointer"
                                                title={student.feeStatus === "Paid" ? "Mark Unpaid" : "Mark Paid"}
                                                aria-label={`Toggle fee status for ${student.name}`}
                                            >
                                                <CheckCircle2 size={17} />
                                            </button>
                                            <Link
                                                href={`/admin/students/${student.id}`}
                                                className="p-2 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 transition-colors"
                                                title="View Student"
                                                aria-label={`View ${student.name}`}
                                            >
                                                <Eye size={17} />
                                            </Link>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Tutor Salary Table */}
            <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 overflow-hidden">
                <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center">
                    <div>
                        <h2 className="text-lg font-bold text-slate-900">Tutor Hourly Salary Breakdown</h2>
                        <p className="text-xs text-slate-500">Log teaching hours and inspect Brevo invite delivery status.</p>
                    </div>
                    <Link href="/admin/tutors" className="text-xs font-semibold text-emerald-600 hover:underline">
                        Manage Tutors
                    </Link>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-slate-100/80 border-b border-slate-200">
                            <tr>
                                <th className="py-4 pl-6 pr-4">
                                    <SortableHeader
                                        label="Tutor"
                                        active={salarySort.key === "name"}
                                        direction={salarySort.direction}
                                        onClick={() => setSalarySort((s) => toggleSortState(s, "name"))}
                                    />
                                </th>
                                <th className="py-4 px-4">
                                    <SortableHeader
                                        label="Brevo Invite"
                                        active={salarySort.key === "inviteStatus"}
                                        direction={salarySort.direction}
                                        onClick={() => setSalarySort((s) => toggleSortState(s, "inviteStatus"))}
                                    />
                                </th>
                                <th className="py-4 px-4 text-right">
                                    <SortableHeader
                                        label="Hourly Rate"
                                        align="right"
                                        active={salarySort.key === "hourlyRate"}
                                        direction={salarySort.direction}
                                        onClick={() => setSalarySort((s) => toggleSortState(s, "hourlyRate"))}
                                    />
                                </th>
                                <th className="py-4 px-4 text-right">
                                    <SortableHeader
                                        label="Hours"
                                        align="right"
                                        active={salarySort.key === "hoursWorked"}
                                        direction={salarySort.direction}
                                        onClick={() => setSalarySort((s) => toggleSortState(s, "hoursWorked"))}
                                    />
                                </th>
                                <th className="py-4 px-4 text-right">
                                    <SortableHeader
                                        label="Salary Owed"
                                        align="right"
                                        active={salarySort.key === "totalSalary"}
                                        direction={salarySort.direction}
                                        onClick={() => setSalarySort((s) => toggleSortState(s, "totalSalary"))}
                                    />
                                </th>
                                <th className="py-4 pl-4 pr-6 text-right text-xs font-semibold uppercase tracking-wider text-slate-600">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-sm">
                            {sortedTutorSalaries.map((tutor) => (
                                <tr key={tutor.id} className="hover:bg-slate-50/70 transition-colors">
                                    <td className="py-5 pl-6 pr-4">
                                        <div className="font-bold text-slate-900">{tutor.name}</div>
                                        <div className="text-xs text-slate-500">{tutor.email}</div>
                                    </td>
                                    <td className="py-5 px-4">
                                        <StatusChip status={tutor.inviteStatus} />
                                    </td>
                                    <td className="py-5 px-4 text-right font-medium text-slate-700 tabular-nums">
                                        ${tutor.hourlyRate.toFixed(2)}/hr
                                    </td>
                                    <td className="py-5 px-4 text-right font-medium text-slate-700 tabular-nums">
                                        {tutor.hoursWorked.toFixed(1)}h
                                    </td>
                                    <td className="py-5 px-4 text-right font-bold text-emerald-700 tabular-nums">
                                        ${tutor.totalSalary.toFixed(2)}
                                    </td>
                                    <td className="py-5 pl-4 pr-6 text-right">
                                        <div className="inline-flex items-center gap-1">
                                            <button
                                                type="button"
                                                disabled={busyId === `tutor-${tutor.id}`}
                                                onClick={() => void addTutorHour(tutor.id)}
                                                className="p-2 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 transition-colors cursor-pointer"
                                                title="Log +1 Hour"
                                                aria-label={`Log +1 hour for ${tutor.name}`}
                                            >
                                                <PlusCircle size={17} />
                                            </button>
                                            <Link
                                                href={`/admin/tutors/${tutor.id}`}
                                                className="p-2 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 transition-colors"
                                                title="View Tutor"
                                                aria-label={`View ${tutor.name}`}
                                            >
                                                <Eye size={17} />
                                            </Link>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Recent Leads & DLQ Alert */}
            <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 overflow-hidden">
                <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <h2 className="text-lg font-bold text-slate-900">Recent Incoming Leads</h2>
                        {overview && overview.dlqPendingCount > 0 && (
                            <Link
                                href="/admin/leads"
                                className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 border border-rose-200 px-3 py-1 text-xs font-semibold text-rose-700"
                            >
                                <AlertTriangle size={13} /> {overview.dlqPendingCount} DLQ Alert
                            </Link>
                        )}
                    </div>
                    <Link href="/admin/leads" className="text-xs font-semibold text-emerald-600 hover:underline">
                        View All Leads &amp; DLQ
                    </Link>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-slate-100/80 border-b border-slate-200">
                            <tr>
                                <th className="py-4 pl-6 pr-4 text-xs font-semibold uppercase tracking-wider text-slate-600">
                                    Lead Name
                                </th>
                                <th className="py-4 px-4 text-xs font-semibold uppercase tracking-wider text-slate-600">
                                    Confirmed Role
                                </th>
                                <th className="py-4 px-4 text-xs font-semibold uppercase tracking-wider text-slate-600">
                                    Tutor &amp; Time
                                </th>
                                <th className="py-4 px-4 text-xs font-semibold uppercase tracking-wider text-slate-600">
                                    Date
                                </th>
                                <th className="py-4 pl-4 pr-6 text-xs font-semibold uppercase tracking-wider text-slate-600">
                                    Status
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-sm">
                            {recentLeads.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="py-10 text-center text-slate-500">
                                        No leads submitted yet.
                                    </td>
                                </tr>
                            ) : (
                                recentLeads.map((lead) => (
                                    <tr key={lead.id} className="hover:bg-slate-50/70 transition-colors">
                                        <td className="py-4 pl-6 pr-4">
                                            <div className="font-bold text-slate-900">{lead.fullName}</div>
                                            <div className="text-xs text-slate-500">{lead.email}</div>
                                        </td>
                                        <td className="py-4 px-4">
                                            <StatusChip status={lead.submittedRole} />
                                        </td>
                                        <td className="py-4 px-4 text-slate-600 text-xs">
                                            {lead.selectedTutorName || "Unassigned"} · {lead.preferredTime || "—"}
                                        </td>
                                        <td className="py-4 px-4 text-slate-500 text-xs whitespace-nowrap">
                                            {formatAbbreviatedDate(lead.createdAt)}
                                        </td>
                                        <td className="py-4 pl-4 pr-6">
                                            <StatusChip status={lead.status} />
                                        </td>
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
