"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CheckCircle2, CreditCard, RefreshCw, RotateCcw, XCircle } from "lucide-react";
import { SortableHeader } from "@/components/admin/SortableHeader";
import { StatusChip } from "@/components/admin/StatusChip";
import { TableSearchBar } from "@/components/admin/TableSearchBar";
import { UnderlineTabs } from "@/components/admin/UnderlineTabs";
import { fetchWithTimeout } from "@/lib/http/fetchWithTimeout";
import type { PaymentRecord } from "@/lib/services/paymentService";
import { formatAbbreviatedDate } from "@/lib/utils/formatDate";
import { compareValues, toggleSortState, type SortState } from "@/lib/utils/tableSort";

type PaymentStatusTab = "All" | "Pending" | "Confirmed" | "Rejected" | "Refunded";
type PaymentSortKey = "createdAt" | "studentName" | "amount" | "status";

export default function AdminPaymentsPage() {
    const [payments, setPayments] = useState<PaymentRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [feedback, setFeedback] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [busyId, setBusyId] = useState<string | null>(null);
    const [statusTab, setStatusTab] = useState<PaymentStatusTab>("All");
    const [searchQuery, setSearchQuery] = useState("");
    const [sortState, setSortState] = useState<SortState<PaymentSortKey>>({
        key: "createdAt",
        direction: "desc",
    });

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

    const statusTabs = useMemo(
        () => [
            { id: "All" as const, label: "All Payments", count: payments.length },
            {
                id: "Pending" as const,
                label: "Pending",
                count: payments.filter((p) => p.status === "Pending").length,
            },
            {
                id: "Confirmed" as const,
                label: "Confirmed",
                count: payments.filter((p) => p.status === "Confirmed").length,
            },
            {
                id: "Rejected" as const,
                label: "Rejected",
                count: payments.filter((p) => p.status === "Rejected").length,
            },
            {
                id: "Refunded" as const,
                label: "Refunded",
                count: payments.filter((p) => p.status === "Refunded").length,
            },
        ],
        [payments]
    );

    const visiblePayments = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        const filtered = payments.filter((p) => {
            if (statusTab !== "All" && p.status !== statusTab) return false;
            if (!q) return true;
            return (
                p.receiptNumber.toLowerCase().includes(q) ||
                p.studentName.toLowerCase().includes(q) ||
                p.studentEmail.toLowerCase().includes(q) ||
                p.planName.toLowerCase().includes(q) ||
                p.gateway.toLowerCase().includes(q) ||
                p.transactionRef.toLowerCase().includes(q)
            );
        });
        return [...filtered].sort((a, b) =>
            compareValues(a[sortState.key], b[sortState.key], sortState.direction)
        );
    }, [payments, statusTab, searchQuery, sortState]);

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

            <div className="space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <TableSearchBar
                        value={searchQuery}
                        onChange={setSearchQuery}
                        placeholder="Search receipt, student, plan, gateway, or transaction ref..."
                    />
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                        Showing <span className="font-semibold text-slate-800 dark:text-slate-200">{visiblePayments.length}</span> of{" "}
                        <span className="font-semibold text-slate-800 dark:text-slate-200">{payments.length}</span> transactions
                    </div>
                </div>
                <UnderlineTabs tabs={statusTabs} activeTab={statusTab} onChange={setStatusTab} />
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                        <thead className="bg-slate-100/80 dark:bg-slate-800/80 border-b border-border text-xs uppercase text-slate-600 dark:text-slate-300">
                            <tr>
                                <th className="py-4 pl-6 pr-4">
                                    <SortableHeader
                                        label="Receipt & Date"
                                        active={sortState.key === "createdAt"}
                                        direction={sortState.direction}
                                        onClick={() => setSortState((s) => toggleSortState(s, "createdAt"))}
                                    />
                                </th>
                                <th className="py-4 px-4">
                                    <SortableHeader
                                        label="Student"
                                        active={sortState.key === "studentName"}
                                        direction={sortState.direction}
                                        onClick={() => setSortState((s) => toggleSortState(s, "studentName"))}
                                    />
                                </th>
                                <th className="py-4 px-4">Plan &amp; Course</th>
                                <th className="py-4 px-4">Gateway &amp; Tx Ref</th>
                                <th className="py-4 px-4 text-right">
                                    <SortableHeader
                                        label="Amount"
                                        align="right"
                                        active={sortState.key === "amount"}
                                        direction={sortState.direction}
                                        onClick={() => setSortState((s) => toggleSortState(s, "amount"))}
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
                                <th className="py-4 pl-4 pr-6 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {visiblePayments.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="py-10 text-center text-slate-500">
                                        {payments.length === 0
                                            ? "No payment transactions yet."
                                            : "No payment transactions match your current filter."}
                                    </td>
                                </tr>
                            ) : (
                                visiblePayments.map((p) => (
                                    <tr key={p.id} className="hover:bg-emerald-50/35 dark:hover:bg-slate-800/40 transition-colors">
                                        <td className="py-5 pl-6 pr-4 text-xs">
                                            <div className="font-mono font-bold text-slate-900 dark:text-white">{p.receiptNumber}</div>
                                            <div className="text-slate-500">{formatAbbreviatedDate(p.createdAt)}</div>
                                        </td>
                                        <td className="py-5 px-4">
                                            <div className="font-bold text-slate-900 dark:text-white">{p.studentName}</div>
                                            <div className="text-xs text-slate-500">{p.studentEmail}</div>
                                        </td>
                                        <td className="py-5 px-4 text-xs">
                                            <div className="font-semibold">{p.planName}</div>
                                            <div className="text-slate-500">{p.course}</div>
                                        </td>
                                        <td className="py-5 px-4 text-xs">
                                            <div className="font-semibold">{p.gateway}</div>
                                            <div className="font-mono text-slate-500">{p.transactionRef}</div>
                                        </td>
                                        <td className="py-5 px-4 text-right font-bold tabular-nums text-slate-900 dark:text-white">
                                            ${p.amount.toLocaleString()}
                                        </td>
                                        <td className="py-5 px-4">
                                            <StatusChip status={p.status} />
                                        </td>
                                        <td className="py-5 pl-4 pr-6 text-right whitespace-nowrap">
                                            <div className="inline-flex items-center gap-1.5">
                                                {p.status === "Pending" && (
                                                    <>
                                                        <button
                                                            type="button"
                                                            disabled={busyId === p.id}
                                                            onClick={() => void handleAction(p.id, "confirm")}
                                                            title="Confirm payment & activate subscription"
                                                            aria-label={`Confirm payment ${p.receiptNumber}`}
                                                            className="p-2 rounded-lg text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 transition-colors cursor-pointer disabled:opacity-50"
                                                        >
                                                            <CheckCircle2 size={17} />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            disabled={busyId === p.id}
                                                            onClick={() => void handleAction(p.id, "reject")}
                                                            title="Reject payment"
                                                            aria-label={`Reject payment ${p.receiptNumber}`}
                                                            className="p-2 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors cursor-pointer disabled:opacity-50"
                                                        >
                                                            <XCircle size={17} />
                                                        </button>
                                                    </>
                                                )}
                                                {p.status === "Confirmed" && (
                                                    <button
                                                        type="button"
                                                        disabled={busyId === p.id}
                                                        onClick={() => void handleAction(p.id, "refund")}
                                                        title="Issue refund"
                                                        aria-label={`Refund payment ${p.receiptNumber}`}
                                                        className="p-2 rounded-lg text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/50 transition-colors cursor-pointer disabled:opacity-50"
                                                    >
                                                        <RotateCcw size={17} />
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
