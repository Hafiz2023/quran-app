"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, DollarSign, ShieldAlert } from "lucide-react";
import { StatusChip } from "@/components/admin/StatusChip";
import { fetchWithTimeout } from "@/lib/http/fetchWithTimeout";
import type {
    SalaryDeductionRecord,
    SalaryDisputeRecord,
    SalaryPayoutRecord,
    TutorSalaryCalculation,
} from "@/lib/services/salaryService";

export default function AdminSalariesPage() {
    const [calculations, setCalculations] = useState<TutorSalaryCalculation[]>([]);
    const [deductions, setDeductions] = useState<SalaryDeductionRecord[]>([]);
    const [payouts, setPayouts] = useState<SalaryPayoutRecord[]>([]);
    const [disputes, setDisputes] = useState<SalaryDisputeRecord[]>([]);
    const [feedback, setFeedback] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const [deductionForm, setDeductionForm] = useState({
        tutorId: "",
        amount: "10",
        reason: "Verified unauthorized absence",
    });

    const loadAll = useCallback(async () => {
        const res = await fetchWithTimeout("/api/salaries");
        if (res.ok) {
            const json = await res.json();
            setCalculations(json.calculations ?? []);
            setDeductions(json.deductions ?? []);
            setPayouts(json.payouts ?? []);
            setDisputes(json.disputes ?? []);
            if (json.calculations?.[0] && !deductionForm.tutorId) {
                setDeductionForm((prev) => ({ ...prev, tutorId: json.calculations[0].tutorId }));
            }
        }
    }, [deductionForm.tutorId]);

    useEffect(() => {
        const timer = setTimeout(() => {
            void loadAll();
        }, 0);
        return () => clearTimeout(timer);
    }, [loadAll]);

    const handleApplyDeduction = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setFeedback(null);
        const res = await fetchWithTimeout("/api/salaries", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                action: "deduction",
                tutorId: deductionForm.tutorId,
                amount: Number(deductionForm.amount),
                reason: deductionForm.reason,
            }),
        });
        const json = await res.json().catch(() => null);
        if (!res.ok) {
            setError(json?.error ?? "Failed to apply deduction.");
            return;
        }
        setFeedback("Deduction applied to tutor salary ledger.");
        await loadAll();
    };

    const handleGeneratePayout = async (tutorId: string, periodType: "Weekly" | "Monthly") => {
        setError(null);
        setFeedback(null);
        const res = await fetchWithTimeout("/api/salaries", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                action: "generate_payout",
                tutorId,
                periodType,
                markPaid: false,
            }),
        });
        const json = await res.json().catch(() => null);
        if (!res.ok) {
            setError(json?.error ?? "Failed to generate payout.");
            return;
        }
        setFeedback(`Generated ${periodType} payout ${json.payout.payoutRef} ($${json.payout.netAmount}).`);
        await loadAll();
    };

    const handleMarkPaid = async (payoutId: string) => {
        await fetchWithTimeout("/api/salaries", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "mark_paid", payoutId }),
        });
        setFeedback("Salary payout marked as Paid.");
        await loadAll();
    };

    const handleDiscipline = async (
        tutorId: string,
        action: "warn" | "suspend" | "block" | "reactivate"
    ) => {
        setError(null);
        setFeedback(null);
        const res = await fetchWithTimeout(`/api/tutors/${tutorId}/discipline`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                action,
                note: `Administrative ${action} applied via Payroll & Discipline Console`,
            }),
        });
        const json = await res.json().catch(() => null);
        if (!res.ok) {
            setError(json?.error ?? "Failed to update tutor discipline.");
            return;
        }
        setFeedback(
            `Tutor action "${action}" completed. ${
                json.replacementsTriggered ? `${json.replacementsTriggered} upcoming class(es) auto-replaced.` : ""
            }`
        );
        await loadAll();
    };

    const handleResolveDispute = async (disputeId: string, decision: "Approved" | "Rejected") => {
        await fetchWithTimeout("/api/salaries/disputes", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                disputeId,
                decision,
                adminNotes: decision === "Approved" ? "Dispute approved & deduction waived" : "Verified against class logs",
            }),
        });
        setFeedback(`Dispute ${decision}.`);
        await loadAll();
    };

    const handleToggleRateMode = async (calc: TutorSalaryCalculation) => {
        const nextMode = calc.rateMode === "hourly" ? "per_class" : "hourly";
        await fetchWithTimeout("/api/salaries", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                action: "configure_rate",
                tutorId: calc.tutorId,
                rateMode: nextMode,
            }),
        });
        setFeedback(`Switched ${calc.name} to ${nextMode} billing mode.`);
        await loadAll();
    };

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold flex items-center gap-2">
                    <DollarSign className="text-emerald-600" /> Automatic Tutor Salary, Deductions &amp; Discipline
                </h1>
                <p className="text-sm text-slate-500">
                    Calculates weekly &amp; monthly salaries from verified completed classes only, with deductions, disputes, and discipline controls.
                </p>
            </div>

            {error && <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
            {feedback && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 flex items-center gap-2">
                    <CheckCircle2 size={16} /> {feedback}
                </div>
            )}

            {/* Tutor Salary Table */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                        <thead className="bg-slate-100/80 dark:bg-slate-800/80 border-b border-border text-xs uppercase text-slate-600 dark:text-slate-300">
                            <tr>
                                <th className="py-4 pl-6 pr-4">Tutor &amp; Status</th>
                                <th className="py-4 px-4">Rate Mode</th>
                                <th className="py-4 px-4 text-right">Verified Classes &amp; Hours</th>
                                <th className="py-4 px-4 text-right">Weekly / Monthly Gross</th>
                                <th className="py-4 px-4 text-right">Deductions</th>
                                <th className="py-4 px-4 text-right">Net Payable</th>
                                <th className="py-4 pl-4 pr-6 text-right">Actions &amp; Discipline</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {calculations.map((c) => (
                                <tr key={c.tutorId} className="hover:bg-emerald-50/35 dark:hover:bg-slate-800/40 transition-colors">
                                    <td className="py-5 pl-6 pr-4">
                                        <div className="font-bold text-slate-900 dark:text-white">{c.name}</div>
                                        <div className="flex items-center gap-2 mt-1">
                                            <StatusChip status={c.status} />
                                            <span className="text-[11px] text-slate-500">Warnings: {c.warningCount}</span>
                                        </div>
                                    </td>
                                    <td className="py-5 px-4 text-xs">
                                        <div className="font-semibold tabular-nums">
                                            {c.rateMode === "per_class"
                                                ? `$${c.perClassRate}/class`
                                                : `$${c.hourlyRate}/hr`}
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => void handleToggleRateMode(c)}
                                            className="text-emerald-600 hover:underline font-semibold cursor-pointer"
                                        >
                                            Switch to {c.rateMode === "hourly" ? "Per-Class" : "Hourly"}
                                        </button>
                                    </td>
                                    <td className="py-5 px-4 text-right text-xs tabular-nums">
                                        <div>{c.verifiedCompletedClasses} completed</div>
                                        <div className="text-slate-500">
                                            W: {c.weeklyHours}h · M: {c.monthlyHours}h
                                        </div>
                                    </td>
                                    <td className="py-5 px-4 text-right text-xs font-semibold tabular-nums">
                                        ${c.weeklySalaryGross.toFixed(2)} / ${c.monthlySalaryGross.toFixed(2)}
                                    </td>
                                    <td className="py-5 px-4 text-right text-xs font-bold text-rose-600 tabular-nums">
                                        -${c.totalDeductions.toFixed(2)}
                                    </td>
                                    <td className="py-5 px-4 text-right font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">
                                        ${c.netMonthlySalary.toFixed(2)}
                                    </td>
                                    <td className="py-5 pl-4 pr-6 text-right whitespace-nowrap">
                                        <div className="inline-flex flex-wrap gap-1 justify-end">
                                            <button
                                                type="button"
                                                onClick={() => void handleGeneratePayout(c.tutorId, "Weekly")}
                                                className="px-2 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-bold cursor-pointer"
                                            >
                                                + Weekly Pay
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => void handleGeneratePayout(c.tutorId, "Monthly")}
                                                className="px-2 py-1 rounded-lg bg-emerald-800 text-white text-[11px] font-bold cursor-pointer"
                                            >
                                                + Monthly Pay
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => void handleDiscipline(c.tutorId, "warn")}
                                                className="px-2 py-1 rounded-lg border border-amber-300 text-amber-700 text-[11px] font-bold cursor-pointer"
                                            >
                                                Warn
                                            </button>
                                            {c.status === "Active" ? (
                                                <button
                                                    type="button"
                                                    onClick={() => void handleDiscipline(c.tutorId, "suspend")}
                                                    className="px-2 py-1 rounded-lg border border-rose-200 text-rose-600 text-[11px] font-bold cursor-pointer"
                                                >
                                                    Suspend
                                                </button>
                                            ) : (
                                                <button
                                                    type="button"
                                                    onClick={() => void handleDiscipline(c.tutorId, "reactivate")}
                                                    className="px-2 py-1 rounded-lg border border-emerald-200 text-emerald-700 text-[11px] font-bold cursor-pointer"
                                                >
                                                    Reactivate
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
                {/* Apply Deduction */}
                <form
                    onSubmit={handleApplyDeduction}
                    className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4"
                >
                    <h2 className="font-bold text-lg">Apply Absence / Penalty Deduction</h2>
                    <div className="grid sm:grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Tutor</label>
                            <select
                                value={deductionForm.tutorId}
                                onChange={(e) => setDeductionForm({ ...deductionForm, tutorId: e.target.value })}
                                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                            >
                                {calculations.map((c) => (
                                    <option key={c.tutorId} value={c.tutorId}>{c.name}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Amount ($)</label>
                            <input
                                type="number"
                                min={1}
                                value={deductionForm.amount}
                                onChange={(e) => setDeductionForm({ ...deductionForm, amount: e.target.value })}
                                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Reason</label>
                        <input
                            required
                            type="text"
                            value={deductionForm.reason}
                            onChange={(e) => setDeductionForm({ ...deductionForm, reason: e.target.value })}
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                        />
                    </div>
                    <button
                        type="submit"
                        className="rounded-xl bg-rose-600 hover:bg-rose-700 text-white px-5 py-2.5 text-sm font-bold cursor-pointer"
                    >
                        Apply Deduction
                    </button>

                    {deductions.length > 0 && (
                        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                            <h3 className="text-xs font-bold uppercase text-slate-500">Deduction History</h3>
                            {deductions.slice(0, 6).map((d) => (
                                <div key={d.id} className="text-xs flex justify-between items-center p-2 rounded-lg bg-slate-50 dark:bg-slate-800">
                                    <span>{d.tutorName}: -${d.amount} ({d.reason})</span>
                                    <StatusChip status={d.status} />
                                </div>
                            ))}
                        </div>
                    )}
                </form>

                {/* Disputes & Payouts */}
                <div className="space-y-6">
                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
                        <h2 className="font-bold text-lg flex items-center gap-2">
                            <ShieldAlert size={18} className="text-amber-600" /> Tutor Attendance &amp; Salary Disputes
                        </h2>
                        {disputes.length === 0 ? (
                            <p className="text-xs text-slate-500">No disputes filed.</p>
                        ) : (
                            <div className="space-y-3">
                                {disputes.map((d) => (
                                    <div key={d.id} className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 text-xs space-y-2">
                                        <div className="flex justify-between items-center">
                                            <span className="font-bold">{d.tutorName} · {d.disputeType}</span>
                                            <StatusChip status={d.status} />
                                        </div>
                                        <p className="text-slate-600 dark:text-slate-300">{d.reason}</p>
                                        {d.status === "Pending" && (
                                            <div className="flex gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => void handleResolveDispute(d.id, "Approved")}
                                                    className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer"
                                                >
                                                    Approve &amp; Waive
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => void handleResolveDispute(d.id, "Rejected")}
                                                    className="px-2.5 py-1 rounded-lg border border-rose-200 text-rose-600 font-bold cursor-pointer"
                                                >
                                                    Reject
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
                        <h2 className="font-bold text-lg">Salary Payout Ledger</h2>
                        {payouts.length === 0 ? (
                            <p className="text-xs text-slate-500">No payout statements generated yet.</p>
                        ) : (
                            <div className="space-y-2">
                                {payouts.map((p) => (
                                    <div key={p.id} className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 text-xs flex justify-between items-center">
                                        <div>
                                            <div className="font-bold">{p.payoutRef} · {p.tutorName} ({p.periodType})</div>
                                            <div className="text-slate-500">Net: ${p.netAmount.toFixed(2)}</div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <StatusChip status={p.status} />
                                            {p.status === "Pending" && (
                                                <button
                                                    type="button"
                                                    onClick={() => void handleMarkPaid(p.id)}
                                                    className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer"
                                                >
                                                    Mark Paid
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
