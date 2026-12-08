"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
    BookOpen,
    Calendar,
    CheckCircle2,
    Clock,
    CreditCard,
    DollarSign,
    FileSpreadsheet,
    GraduationCap,
    Printer,
    RefreshCw,
    Users,
} from "lucide-react";
import {
    InteractiveBarChart,
    InteractiveDonutChart,
    InteractiveLineChart,
} from "@/components/charts/InteractiveCharts";
import { StatusChip } from "@/components/admin/StatusChip";
import { fetchWithTimeout } from "@/lib/http/fetchWithTimeout";
import type { AdminMasterAnalytics, AnalyticsRange } from "@/lib/services/analyticsService";
import type { AdminFinanceOverview } from "@/lib/services/financeService";

interface CombinedAnalyticsResponse extends AdminFinanceOverview {
    master: AdminMasterAnalytics;
}

function ResponsiveText({ mobile, desktop }: { mobile: string; desktop: string }) {
    return (
        <>
            <span className="sm:hidden">{mobile}</span>
            <span className="hidden sm:inline">{desktop}</span>
        </>
    );
}

export default function AdminDashboard() {
    const [data, setData] = useState<CombinedAnalyticsResponse | null>(null);
    const [range, setRange] = useState<AnalyticsRange>("all");
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const loadDashboard = useCallback(async (selectedRange: AnalyticsRange) => {
        setLoading(true);
        setErrorMessage(null);
        try {
            const res = await fetchWithTimeout(`/api/admin/analytics?range=${selectedRange}`, {
                timeoutMs: 30000,
            });
            if (!res.ok) {
                const err = await res.json().catch(() => null);
                setErrorMessage(err?.error ?? "Unable to load admin analytics.");
                return;
            }
            const json: CombinedAnalyticsResponse = await res.json();
            setData(json);
        } catch {
            setErrorMessage("Request timed out while loading admin analytics.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadDashboard(range);
    }, [loadDashboard, range]);

    const handleExportExcelCsv = () => {
        if (!data?.master) return;
        const k = data.master.kpis;
        const rows = [
            ["Qutor Online Quran Academy - Master Analytics Report", `Range: ${range}`],
            [],
            ["Metric", "Value"],
            ["Total Students", k.totalStudents],
            ["Active Students", k.activeStudents],
            ["Total Tutors", k.totalTutors],
            ["Active Tutors", k.activeTutors],
            ["Available Tutors", k.availableTutors],
            ["Active Subscriptions", k.activeSubscriptions],
            ["Weekly Bookings", k.weeklyBookings],
            ["Monthly Bookings", k.monthlyBookings],
            ["Yearly Bookings", k.yearlyBookings],
            ["Today's Classes", k.todaysClasses],
            ["Completed Classes", k.completedClasses],
            ["Cancelled Classes", k.cancelledClasses],
            ["Missed Classes", k.missedClasses],
            ["Total Revenue ($)", k.totalRevenue],
            ["Pending Payments ($)", k.pendingPayments],
            ["Tutor Salary Expenses ($)", k.tutorSalaryExpenses],
            ["Tutor Attendance Rate (%)", k.tutorAttendanceRate],
            ["Total PDF Books", k.totalBooks],
            [],
            ["Course Popularity", "Enrollments + Bookings"],
            ...data.master.charts.coursePopularity.map((c) => [c.label, c.value]),
            [],
            ["Tutor Salaries", "Net Salary ($)"],
            ...data.master.charts.tutorSalaryExpenses.map((t) => [t.label, t.value]),
        ];

        const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `qutor-analytics-${range}-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const kpis = data?.master?.kpis;
    const charts = data?.master?.charts;

    return (
        <div className="space-y-6 sm:space-y-8">
            {/* Header & Controls */}
            <div className="flex flex-wrap justify-between items-start sm:items-end gap-4">
                <div className="min-w-0 flex-1">
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                        <ResponsiveText
                            mobile="Admin Dashboard"
                            desktop="Admin Master Dashboard & Real-Time Analytics"
                        />
                    </h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        <ResponsiveText
                            mobile="Live stats, reports & charts"
                            desktop="Live academy KPIs, 10 interactive database charts, date filters, and Excel/PDF exports."
                        />
                    </p>
                </div>

                <div className="flex w-full flex-wrap items-center gap-2 no-print sm:w-auto">
                    <div className="inline-flex rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-1">
                        {(
                            [
                                { id: "7d", label: "7D" },
                                { id: "30d", label: "30D" },
                                { id: "90d", label: "90D" },
                                { id: "1y", label: "1Y" },
                                { id: "all", label: "All" },
                            ] as const
                        ).map((opt) => (
                            <button
                                key={opt.id}
                                type="button"
                                onClick={() => setRange(opt.id)}
                                className={`min-h-10 px-2.5 sm:px-3 rounded-lg text-xs font-bold cursor-pointer ${
                                    range === opt.id
                                        ? "bg-emerald-600 text-white"
                                        : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                                }`}
                            >
                                {opt.label}
                            </button>
                        ))}
                    </div>

                    <button
                        type="button"
                        onClick={handleExportExcelCsv}
                        aria-label="Export Excel (CSV)"
                        className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/60 px-3 sm:px-3.5 py-2 text-xs font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 cursor-pointer"
                    >
                        <FileSpreadsheet size={14} />
                        <ResponsiveText mobile="CSV" desktop="Export Excel (CSV)" />
                    </button>

                    <button
                        type="button"
                        onClick={() => window.print()}
                        aria-label="Export PDF Report"
                        className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 sm:px-3.5 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 cursor-pointer"
                    >
                        <Printer size={14} />
                        <ResponsiveText mobile="PDF" desktop="Export PDF Report" />
                    </button>

                    <button
                        type="button"
                        onClick={() => void loadDashboard(range)}
                        aria-label="Refresh analytics"
                        className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 sm:px-3.5 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 cursor-pointer"
                    >
                        <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
                        <ResponsiveText mobile="Reload" desktop="Refresh" />
                    </button>
                </div>
            </div>

            {errorMessage && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                    {errorMessage}
                </div>
            )}

            {/* Master KPI Cards (Covering all required Admin metrics) */}
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
                <div className="bg-card min-w-0 p-3 sm:p-5 rounded-2xl border border-border shadow-xs qutor-card-hover space-y-1.5">
                    <div className="flex min-w-0 justify-between items-center gap-2 text-[10px] sm:text-xs font-semibold uppercase text-slate-500">
                        <span className="min-w-0 leading-tight"><ResponsiveText mobile="Students" desktop="Students (Active / Total)" /></span>
                        <Users size={18} className="shrink-0 text-emerald-600" />
                    </div>
                    <div className="text-xl sm:text-2xl font-extrabold tabular-nums">
                        {kpis?.activeStudents ?? 0} / {kpis?.totalStudents ?? 0}
                    </div>
                    <p className="text-[10px] sm:text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                        {kpis?.activeSubscriptions ?? 0} active subs
                    </p>
                </div>

                <div className="bg-white dark:bg-slate-900 min-w-0 p-3 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-1.5">
                    <div className="flex min-w-0 justify-between items-center gap-2 text-[10px] sm:text-xs font-semibold uppercase text-slate-500">
                        <span className="min-w-0 leading-tight"><ResponsiveText mobile="Tutors" desktop="Tutors (Active / Available)" /></span>
                        <GraduationCap size={18} className="shrink-0 text-emerald-600" />
                    </div>
                    <div className="text-xl sm:text-2xl font-extrabold tabular-nums">
                        {kpis?.activeTutors ?? 0} / {kpis?.availableTutors ?? 0}
                    </div>
                    <p className="text-[10px] sm:text-xs text-slate-500">
                        {kpis?.totalTutors ?? 0} total · {kpis?.tutorAttendanceRate ?? 100}% present
                    </p>
                </div>

                <div className="bg-card min-w-0 p-3 sm:p-5 rounded-2xl border border-border shadow-xs qutor-card-hover space-y-1.5">
                    <div className="flex min-w-0 justify-between items-center gap-2 text-[10px] sm:text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
                        <span className="min-w-0 leading-tight"><ResponsiveText mobile="Bookings W/M/Y" desktop="Bookings (W / M / Y)" /></span>
                        <Calendar size={18} className="shrink-0 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div className="text-xl sm:text-2xl font-extrabold tabular-nums">
                        {kpis?.weeklyBookings ?? 0} / {kpis?.monthlyBookings ?? 0} / {kpis?.yearlyBookings ?? 0}
                    </div>
                    <p className="text-[10px] sm:text-xs text-slate-500">
                        Today {kpis?.todaysClasses ?? 0} · Repl. {kpis?.replacementsCount ?? 0}
                    </p>
                </div>

                <div className="bg-white dark:bg-slate-900 min-w-0 p-3 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-1.5">
                    <div className="flex min-w-0 justify-between items-center gap-2 text-[10px] sm:text-xs font-semibold uppercase text-slate-500">
                        <span className="min-w-0 leading-tight"><ResponsiveText mobile="Classes" desktop="Class Outcomes" /></span>
                        <CheckCircle2 size={18} className="shrink-0 text-emerald-600" />
                    </div>
                    <div className="text-xl sm:text-2xl font-extrabold tabular-nums text-emerald-700 dark:text-emerald-400">
                        {kpis?.completedClasses ?? 0} Done
                    </div>
                    <p className="text-[10px] sm:text-xs text-slate-500">
                        {kpis?.cancelledClasses ?? 0} cancelled · {kpis?.missedClasses ?? 0} missed
                    </p>
                </div>

                <div className="bg-white dark:bg-slate-900 min-w-0 p-3 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-1.5">
                    <div className="flex min-w-0 justify-between items-center gap-2 text-[10px] sm:text-xs font-semibold uppercase text-slate-500">
                        <span className="min-w-0 leading-tight"><ResponsiveText mobile="Revenue" desktop="Total Revenue" /></span>
                        <DollarSign size={18} className="shrink-0 text-emerald-600" />
                    </div>
                    <div className="text-xl sm:text-2xl font-extrabold tabular-nums">
                        ${(kpis?.totalRevenue ?? 0).toLocaleString()}
                    </div>
                    <p className="text-[10px] sm:text-xs text-emerald-600 font-medium">Tuition &amp; plans</p>
                </div>

                <div className="bg-white dark:bg-slate-900 min-w-0 p-3 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-1.5">
                    <div className="flex min-w-0 justify-between items-center gap-2 text-[10px] sm:text-xs font-semibold uppercase text-slate-500">
                        <span className="min-w-0 leading-tight"><ResponsiveText mobile="Pending" desktop="Pending Payments" /></span>
                        <CreditCard size={18} className="shrink-0 text-amber-600" />
                    </div>
                    <div className="text-xl sm:text-2xl font-extrabold tabular-nums text-amber-600">
                        ${(kpis?.pendingPayments ?? 0).toLocaleString()}
                    </div>
                    <p className="text-[10px] sm:text-xs text-slate-500">
                        {kpis?.pendingPaymentsCount ?? 0} to verify
                    </p>
                </div>

                <div className="bg-white dark:bg-slate-900 min-w-0 p-3 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-1.5">
                    <div className="flex min-w-0 justify-between items-center gap-2 text-[10px] sm:text-xs font-semibold uppercase text-slate-500">
                        <span className="min-w-0 leading-tight"><ResponsiveText mobile="Tutor Pay" desktop="Tutor Salary Expenses" /></span>
                        <Clock size={18} className="shrink-0 text-emerald-600" />
                    </div>
                    <div className="text-xl sm:text-2xl font-extrabold tabular-nums">
                        ${(kpis?.tutorSalaryExpenses ?? 0).toLocaleString()}
                    </div>
                    <p className="text-[10px] sm:text-xs text-slate-500">Verified classes</p>
                </div>

                <div className="bg-white dark:bg-slate-900 min-w-0 p-3 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-1.5">
                    <div className="flex min-w-0 justify-between items-center gap-2 text-[10px] sm:text-xs font-semibold uppercase text-slate-500">
                        <span className="min-w-0 leading-tight"><ResponsiveText mobile="Books" desktop="PDF Book Store" /></span>
                        <BookOpen size={18} className="shrink-0 text-amber-600" />
                    </div>
                    <div className="text-xl sm:text-2xl font-extrabold tabular-nums">
                        {kpis?.totalBooks ?? 0} Books
                    </div>
                    <p className="text-[10px] sm:text-xs text-slate-500">
                        <Link href="/admin/library" className="text-emerald-600 font-semibold hover:underline">
                            <ResponsiveText mobile="Manage →" desktop="Manage Library →" />
                        </Link>
                    </p>
                </div>
            </div>

            {/* ALL 10 INTERACTIVE CHARTS */}
            {charts && (
                <div className="grid lg:grid-cols-2 gap-6">
                    <InteractiveBarChart
                        title="1. Weekly Classes"
                        subtitle="Total scheduled vs completed classes across recent weeks"
                        data={charts.weeklyStudentClasses}
                        primaryLabel="Booked"
                        secondaryLabel="Completed"
                    />

                    <InteractiveLineChart
                        title="2. Monthly Registrations"
                        subtitle="New student enrollments over the past 6 months"
                        data={charts.monthlyStudentRegistrations}
                        strokeColor="#059669"
                    />

                    <InteractiveBarChart
                        title="3. Tutor Performance"
                        subtitle="Performance index (rating × 20) vs verified completed classes"
                        data={charts.tutorPerformance}
                        primaryLabel="Score"
                        secondaryLabel="Classes"
                    />

                    <InteractiveDonutChart
                        title="4. Student Attendance"
                        subtitle="Completed, confirmed, absent, and cancelled sessions"
                        data={charts.studentAttendance}
                    />

                    <InteractiveDonutChart
                        title="5. Tutor Attendance"
                        subtitle="Tutor presence, scheduled, absent, and auto-replaced sessions"
                        data={charts.tutorAttendance}
                    />

                    <InteractiveLineChart
                        title="6. Monthly Revenue"
                        subtitle="Confirmed payments & subscription revenue per month"
                        data={charts.monthlyRevenue}
                        unitPrefix="$"
                        strokeColor="#d97706"
                    />

                    <InteractiveBarChart
                        title="7. Tutor Salaries"
                        subtitle="Net monthly payout vs deductions per tutor"
                        data={charts.tutorSalaryExpenses}
                        primaryLabel="Net Salary"
                        secondaryLabel="Deductions"
                        unitPrefix="$"
                    />

                    <InteractiveDonutChart
                        title="8. Active Plans"
                        subtitle="Distribution across Weekly, Monthly, and Yearly plans"
                        data={charts.activeSubscriptionPlans}
                    />

                    <InteractiveBarChart
                        title="9. Course Popularity"
                        subtitle="Combined student enrollments & class bookings per Quran course"
                        data={charts.coursePopularity}
                        primaryLabel="Enrollments"
                    />

                    <InteractiveBarChart
                        title="10. PDF Views & Downloads"
                        subtitle="Student engagement across the Islamic Digital Library"
                        data={charts.pdfBookViewsAndDownloads}
                        primaryLabel="Views"
                        secondaryLabel="Downloads"
                    />
                </div>
            )}

            {/* Quick Summary Table: Student Credits & Fee Status */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-xs">
                <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap justify-between items-center gap-3">
                    <div>
                        <h2 className="text-base sm:text-lg font-bold">
                            <ResponsiveText mobile="Student Fees & Credits" desktop="Recent Student Tuition & Credit Overview" />
                        </h2>
                        <p className="text-xs text-slate-500">
                            <ResponsiveText mobile="Quick student snapshot" desktop="Quick snapshot — open Students or Plans for full controls." />
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs font-bold no-print">
                        <Link href="/admin/payments" className="text-emerald-600 hover:underline">
                            <ResponsiveText mobile="Payments" desktop="Verify Payments" />
                        </Link>
                        <Link href="/admin/salaries" className="text-emerald-600 hover:underline">
                            <ResponsiveText mobile="Payroll" desktop="Payroll & Disputes" />
                        </Link>
                        <Link href="/admin/bookings" className="text-emerald-600 hover:underline">
                            <ResponsiveText mobile="Bookings" desktop="Bookings & Replacements" />
                        </Link>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                        <thead className="bg-slate-100/80 dark:bg-slate-800 text-xs uppercase text-slate-600 dark:text-slate-300">
                            <tr>
                                <th className="py-3.5 pl-6 pr-4">Student</th>
                                <th className="py-3.5 px-4">Course</th>
                                <th className="py-3.5 px-4">Fee Amount</th>
                                <th className="py-3.5 pl-4 pr-6">Fee Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {(data?.studentFees ?? []).slice(0, 8).map((s) => (
                                <tr key={s.id}>
                                    <td className="py-3.5 pl-6 pr-4">
                                        <div className="font-bold">{s.name}</div>
                                        <div className="text-xs text-slate-500">{s.email}</div>
                                    </td>
                                    <td className="py-3.5 px-4">{s.course}</td>
                                    <td className="py-3.5 px-4 font-semibold tabular-nums">${s.feeAmount.toFixed(2)}</td>
                                    <td className="py-3.5 pl-4 pr-6">
                                        <StatusChip status={s.feeStatus} />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
