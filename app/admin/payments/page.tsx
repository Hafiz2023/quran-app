"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, CreditCard, RefreshCw } from "lucide-react";
import { StatusChip } from "@/components/admin/StatusChip";
import { fetchWithTimeout } from "@/lib/http/fetchWithTimeout";
import type { PaymentRecord } from "@/lib/services/paymentService";
import { formatAbbreviatedDate } from "@/lib/utils/formatDate";

export default function AdminPaymentsPage() {
    const [payments, setPayments] = useState<PaymentRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [feedback, setFeedback] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [busyId, setBusyId] = useState<string | null>(null);

    const loadPayments = useCallback(async () => {
        setLoading(true);
        try {
            const res = await fetchWithTimeout("/api/payments");
            if (res.ok) {
                const json = await res.json();
                setPayments(Array.isArray(json.payments) ? json.payments : []);
            }
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadPayments();
    }, [loadPayments]);

    const handleAction = async (id: string, action: "confirm" | "reject" | "refund") => {
        setBusyId(id);
        setError(null);
        setFeedback(null);
        try {
            const res = await fetchWithTimeout(`/api/payments/${id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    action,
                    reason:
                        action === "refund"
                            ? "Admin processed refund"
                            : action === "reject"
                              ? "Transaction reference could not be verified"
                              : undefined,
                }),
            });
            const json = await res.json().catch(() => null);
            if (!res.ok) {
                setError(json?.error ?? "Failed to update payment.");
                return;
            }
            setFeedback(
                action === "confirm"
                    ? `Payment ${json.payment.receiptNumber} confirmed & student subscription auto-activated!`
                    : `Payment ${json.payment.receiptNumber} updated to ${json.payment.status}.`
            );
            await loadPayments();
        } finally {
            setBusyId(null);
        }
    };

    const totalConfirmed = payments
        .filter((p) => p.status === "Confirmed")
        .reduce((sum, p) => sum + p.amount, 0);
    const totalPending = payments
        .filter((p) => p.status === "Pending")
        .reduce((sum, p) => sum + p.amount, 0);

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap justify-between items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold flex items-center gap-2">
                        <CreditCard className="text-emerald-600" /> Payment Verification, Receipts &amp; Refunds
                    </h1>
                    <p className="text-sm text-slate-500">
                        Verify JazzCash, EasyPaisa, Bank Transfer, and Online Card transactions. Confirmed payments auto-activate plans.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={() => void loadPayments()}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2 text-xs font-bold cursor-pointer"
                >
                    <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Refresh
                </button>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
                    <span className="text-xs font-semibold uppercase text-slate-500">Confirmed Revenue</span>
                    <div className="text-3xl font-extrabold text-emerald-700 dark:text-emerald-400 mt-1">
                        ${totalConfirmed.toLocaleString()}
                    </div>
                </div>
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
                    <span className="text-xs font-semibold uppercase text-slate-500">Pending Verification</span>
                    <div className="text-3xl font-extrabold text-amber-600 mt-1">
                        ${totalPending.toLocaleString()}
                    </div>
                </div>
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
                    <span className="text-xs font-semibold uppercase text-slate-500">Total Transactions</span>
                    <div className="text-3xl font-extrabold mt-1">{payments.length}</div>
                </div>
            </div>

            {error && <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
            {feedback && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 flex items-center gap-2">
                    <CheckCircle2 size={16} /> {feedback}
                </div>
            )}

            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                        <thead className="bg-slate-100/80 dark:bg-slate-800 text-xs uppercase text-slate-600 dark:text-slate-300">
                            <tr>
                                <th className="py-3.5 pl-6 pr-4">Receipt &amp; Date</th>
                                <th className="py-3.5 px-4">Student</th>
                                <th className="py-3.5 px-4">Plan &amp; Course</th>
                                <th className="py-3.5 px-4">Gateway &amp; Tx Ref</th>
                                <th className="py-3.5 px-4">Amount</th>
                                <th className="py-3.5 px-4">Status</th>
                                <th className="py-3.5 pl-4 pr-6 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {payments.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="py-10 text-center text-slate-500">
                                        No payment transactions yet.
                                    </td>
                                </tr>
                            ) : (
                                payments.map((p) => (
                                    <tr key={p.id}>
                                        <td className="py-4 pl-6 pr-4 text-xs">
                                            <div className="font-mono font-bold">{p.receiptNumber}</div>
                                            <div className="text-slate-500">{formatAbbreviatedDate(p.createdAt)}</div>
                                        </td>
                                        <td className="py-4 px-4">
                                            <div className="font-semibold">{p.studentName}</div>
                                            <div className="text-xs text-slate-500">{p.studentEmail}</div>
                                        </td>
                                        <td className="py-4 px-4 text-xs">
                                            <div className="font-semibold">{p.planName}</div>
                                            <div className="text-slate-500">{p.course}</div>
                                        </td>
                                        <td className="py-4 px-4 text-xs">
                                            <div className="font-semibold">{p.gateway}</div>
                                            <div className="font-mono text-slate-500">{p.transactionRef}</div>
                                        </td>
                                        <td className="py-4 px-4 font-bold tabular-nums">${p.amount}</td>
                                        <td className="py-4 px-4">
                                            <StatusChip status={p.status} />
                                        </td>
                                        <td className="py-4 pl-4 pr-6 text-right whitespace-nowrap">
                                            <div className="inline-flex gap-1.5">
                                                {p.status === "Pending" && (
                                                    <>
                                                        <button
                                                            type="button"
                                                            disabled={busyId === p.id}
                                                            onClick={() => void handleAction(p.id, "confirm")}
                                                            className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 cursor-pointer"
                                                        >
                                                            Confirm &amp; Activate
                                                        </button>
                                                        <button
                                                            type="button"
                                                            disabled={busyId === p.id}
                                                            onClick={() => void handleAction(p.id, "reject")}
                                                            className="px-2.5 py-1 rounded-lg border border-rose-200 text-rose-600 text-xs font-bold hover:bg-rose-50 cursor-pointer"
                                                        >
                                                            Reject
                                                        </button>
                                                    </>
                                                )}
                                                {p.status === "Confirmed" && (
                                                    <button
                                                        type="button"
                                                        disabled={busyId === p.id}
                                                        onClick={() => void handleAction(p.id, "refund")}
                                                        className="px-2.5 py-1 rounded-lg border border-amber-300 text-amber-700 text-xs font-bold hover:bg-amber-50 cursor-pointer"
                                                    >
                                                        Issue Refund
                                                    </button>
                                                )}
                                            </div>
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
