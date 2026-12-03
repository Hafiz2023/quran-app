"use client";

import { useEffect, useMemo, useState } from "react";
import { Archive, CheckCircle2, RefreshCw, Send } from "lucide-react";
import { BulkActionBar } from "@/components/admin/BulkActionBar";
import { SortableHeader } from "@/components/admin/SortableHeader";
import { StatusChip } from "@/components/admin/StatusChip";
import { TableSearchBar } from "@/components/admin/TableSearchBar";
import { UnderlineTabs } from "@/components/admin/UnderlineTabs";
import { fetchWithTimeout } from "@/lib/http/fetchWithTimeout";
import type { EmailDlqRecord } from "@/lib/resilience/dlq";
import type { LeadRecord } from "@/lib/services/leadService";
import { formatAbbreviatedDate } from "@/lib/utils/formatDate";
import { compareValues, toggleSortState, type SortState } from "@/lib/utils/tableSort";

type LeadsTab = "All" | "student" | "tutor" | "dlq";
type LeadSortKey = "fullName" | "submittedRole" | "createdAt" | "status";

export default function AdminLeadsPage() {
    const [leads, setLeads] = useState<LeadRecord[]>([]);
    const [dlqItems, setDlqItems] = useState<EmailDlqRecord[]>([]);
    const [nextCursor, setNextCursor] = useState<string | null>(null);
    const [hasMore, setHasMore] = useState(false);
    const [totalCount, setTotalCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);

    const [activeTab, setActiveTab] = useState<LeadsTab>("All");
    const [searchQuery, setSearchQuery] = useState("");
    const [sortState, setSortState] = useState<SortState<LeadSortKey>>({
        key: "createdAt",
        direction: "desc",
    });
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
    const [bulkBusy, setBulkBusy] = useState(false);
    const [feedback, setFeedback] = useState<string | null>(null);

    const loadInitial = async () => {
        setLoading(true);
        try {
            const [leadsRes, dlqRes] = await Promise.all([
                fetchWithTimeout("/api/leads?limit=20"),
                fetchWithTimeout("/api/admin/dlq"),
            ]);
            if (leadsRes.ok) {
                const page = await leadsRes.json();
                setLeads(page.items ?? []);
                setNextCursor(page.nextCursor ?? null);
                setHasMore(Boolean(page.hasMore));
                setTotalCount(page.totalCount ?? 0);
            }
            if (dlqRes.ok) {
                setDlqItems(await dlqRes.json());
            }
        } catch {
            setFeedback("Request timed out while loading leads and DLQ.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        void loadInitial();
    }, []);

    const loadNextCursorPage = async () => {
        if (!nextCursor || loadingMore) return;
        setLoadingMore(true);
        try {
            const res = await fetchWithTimeout(`/api/leads?limit=20&cursor=${encodeURIComponent(nextCursor)}`);
            if (res.ok) {
                const page = await res.json();
                setLeads((prev) => [...prev, ...(page.items ?? [])]);
                setNextCursor(page.nextCursor ?? null);
                setHasMore(Boolean(page.hasMore));
            }
        } finally {
            setLoadingMore(false);
        }
    };

    const updateLeadStatus = async (id: number, status: "Confirmed" | "Archived") => {
        const res = await fetchWithTimeout(`/api/leads/${id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status }),
        });
        if (res.ok) {
            if (status === "Archived") {
                setLeads((prev) => prev.filter((l) => l.id !== id));
                setSelectedIds((prev) => {
                    const next = new Set(prev);
                    next.delete(String(id));
                    return next;
                });
            } else {
                setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
            }
        }
    };

    const runBulkLeadStatus = async (status: "Confirmed" | "Archived") => {
        if (selectedIds.size === 0) return;
        setBulkBusy(true);
        try {
            const ids = Array.from(selectedIds);
            await Promise.all(
                ids.map((idStr) =>
                    fetchWithTimeout(`/api/leads/${idStr}`, {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ status }),
                    })
                )
            );
            if (status === "Archived") {
                setLeads((prev) => prev.filter((l) => !selectedIds.has(String(l.id))));
            } else {
                setLeads((prev) =>
                    prev.map((l) => (selectedIds.has(String(l.id)) ? { ...l, status } : l))
                );
            }
            setSelectedIds(new Set());
        } finally {
            setBulkBusy(false);
        }
    };

    const retryDlq = async (id: string) => {
        setFeedback(null);
        try {
            const res = await fetchWithTimeout("/api/admin/dlq", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id }),
            });
            const json = await res.json().catch(() => null);
            if (!res.ok) {
                setFeedback(json?.error ?? "Retry failed.");
                return;
            }
            setFeedback(json?.detail ?? "Retry processed.");
            await loadInitial();
        } catch {
            setFeedback("Request timed out while retrying Brevo email.");
        }
    };

    const filteredLeads = useMemo(() => {
        if (activeTab === "dlq") return [];
        let rows = leads;
        if (activeTab === "student" || activeTab === "tutor") {
            rows = rows.filter((l) => l.submittedRole === activeTab);
        }
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase().trim();
            rows = rows.filter(
                (l) =>
                    l.fullName.toLowerCase().includes(q) ||
                    l.email.toLowerCase().includes(q) ||
                    l.serialNumber.toLowerCase().includes(q) ||
                    (l.selectedTutorName ?? "").toLowerCase().includes(q)
            );
        }
        return [...rows].sort((a, b) =>
            compareValues(a[sortState.key], b[sortState.key], sortState.direction)
        );
    }, [leads, activeTab, searchQuery, sortState]);

    const allVisibleSelected =
        filteredLeads.length > 0 && filteredLeads.every((l) => selectedIds.has(String(l.id)));

    const toggleSelectAll = () => {
        const next = new Set(selectedIds);
        if (allVisibleSelected) {
            filteredLeads.forEach((l) => next.delete(String(l.id)));
        } else {
            filteredLeads.forEach((l) => next.add(String(l.id)));
        }
        setSelectedIds(next);
    };

    const toggleRow = (id: string) => {
        const next = new Set(selectedIds);
        if (next.has(id)) {
            next.delete(id);
        } else {
            next.add(id);
        }
        setSelectedIds(next);
    };

    const tabs = [
        { id: "All" as const, label: "All Leads", count: totalCount },
        { id: "student" as const, label: "Student Leads", count: leads.filter((l) => l.submittedRole === "student").length },
        { id: "tutor" as const, label: "Tutor Leads", count: leads.filter((l) => l.submittedRole === "tutor").length },
        { id: "dlq" as const, label: "Brevo DLQ", count: dlqItems.filter((d) => d.status !== "Resolved").length },
    ];

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap justify-between items-center gap-4">
                <div>
                    <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">Leads &amp; Brevo Delivery Queue</h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        Confirmed student/tutor form leads (cursor-paginated) and failed email Dead Letter Queue.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={() => void loadInitial()}
                    className="inline-flex items-center gap-2 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2 min-h-[40px] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-slate-800 hover:border-emerald-300 transition-all active:scale-[0.98] cursor-pointer"
                >
                    <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Refresh
                </button>
            </div>

            {feedback && (
                <div className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 px-4 py-3 text-sm text-emerald-800 dark:text-emerald-200">
                    {feedback}
                </div>
            )}

            <div className="space-y-4">
                <TableSearchBar
                    value={searchQuery}
                    onChange={setSearchQuery}
                    placeholder="Search leads by name, email, tutor, or lead serial..."
                />
                <UnderlineTabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
            </div>

            {activeTab !== "dlq" && (
                <BulkActionBar
                    selectedCount={selectedIds.size}
                    onClearSelection={() => setSelectedIds(new Set())}
                    actions={[
                        {
                            id: "confirm-leads",
                            label: "Mark Confirmed",
                            icon: <CheckCircle2 size={14} />,
                            variant: "success",
                            disabled: bulkBusy,
                            onClick: () => void runBulkLeadStatus("Confirmed"),
                        },
                        {
                            id: "archive-leads",
                            label: "Archive Selected",
                            icon: <Archive size={14} />,
                            variant: "danger",
                            disabled: bulkBusy,
                            onClick: () => void runBulkLeadStatus("Archived"),
                        },
                    ]}
                />
            )}

            {activeTab === "dlq" ? (
                <div className="bg-card rounded-2xl shadow-xs border border-border overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead className="bg-slate-100/80 dark:bg-slate-800/80 border-b border-border">
                                <tr>
                                    <th className="py-4 pl-6 pr-4 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                                        Recipient
                                    </th>
                                    <th className="py-4 px-4 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                                        Template
                                    </th>
                                    <th className="py-4 px-4 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                                        Last Error
                                    </th>
                                    <th className="py-4 px-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                                        Attempts
                                    </th>
                                    <th className="py-4 px-4 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                                        Status
                                    </th>
                                    <th className="py-4 pl-4 pr-6 text-right text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                                        Retry
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                                {dlqItems.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="py-12 text-center text-slate-500 dark:text-slate-400">
                                            Dead Letter Queue is empty.
                                        </td>
                                    </tr>
                                ) : (
                                    dlqItems.map((item) => (
                                        <tr key={item.id} className="hover:bg-emerald-50/40 dark:hover:bg-emerald-950/20 transition-colors">
                                            <td className="py-5 pl-6 pr-4">
                                                <div className="font-bold text-slate-900 dark:text-white">{item.recipientName}</div>
                                                <div className="text-xs text-slate-500 dark:text-slate-400">{item.recipientEmail}</div>
                                            </td>
                                            <td className="py-5 px-4 text-slate-700 dark:text-slate-300 text-xs font-medium">
                                                {item.templateType}
                                            </td>
                                            <td className="py-5 px-4 text-rose-600 dark:text-rose-400 text-xs max-w-xs truncate">
                                                {item.lastError}
                                            </td>
                                            <td className="py-5 px-4 text-right font-semibold tabular-nums">
                                                {item.attemptCount}
                                            </td>
                                            <td className="py-5 px-4">
                                                <StatusChip status={item.status} />
                                            </td>
                                            <td className="py-5 pl-4 pr-6 text-right">
                                                {item.status !== "Resolved" && (
                                                    <button
                                                        type="button"
                                                        onClick={() => void retryDlq(item.id)}
                                                        className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 transition-colors cursor-pointer"
                                                        title="Retry Brevo Dispatch"
                                                    >
                                                        <Send size={16} />
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            ) : (
                <div className="bg-card rounded-2xl shadow-xs border border-border overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead className="bg-slate-100/80 dark:bg-slate-800/80 border-b border-border">
                                <tr>
                                    <th className="py-4 pl-6 pr-2 w-10">
                                        <input
                                            type="checkbox"
                                            aria-label="Select all visible leads"
                                            checked={allVisibleSelected}
                                            onChange={toggleSelectAll}
                                            className="h-4 w-4 rounded border-slate-300 dark:border-slate-600 text-emerald-600 accent-emerald-600 focus:ring-emerald-500 cursor-pointer"
                                        />
                                    </th>
                                    <th className="py-4 px-4">
                                        <SortableHeader
                                            label="Lead"
                                            active={sortState.key === "fullName"}
                                            direction={sortState.direction}
                                            onClick={() => setSortState((s) => toggleSortState(s, "fullName"))}
                                        />
                                    </th>
                                    <th className="py-4 px-4">
                                        <SortableHeader
                                            label="Confirmed Role"
                                            active={sortState.key === "submittedRole"}
                                            direction={sortState.direction}
                                            onClick={() => setSortState((s) => toggleSortState(s, "submittedRole"))}
                                        />
                                    </th>
                                    <th className="py-4 px-4 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                                        Selected Tutor &amp; Time
                                    </th>
                                    <th className="py-4 px-4">
                                        <SortableHeader
                                            label="Submitted"
                                            active={sortState.key === "createdAt"}
                                            direction={sortState.direction}
                                            onClick={() => setSortState((s) => toggleSortState(s, "createdAt"))}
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
                                    <th className="py-4 pl-4 pr-6 text-right text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                                {loading ? (
                                    <tr>
                                        <td colSpan={7} className="py-12 text-center text-slate-500 dark:text-slate-400">
                                            Loading leads...
                                        </td>
                                    </tr>
                                ) : filteredLeads.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="py-12 text-center text-slate-500 dark:text-slate-400">
                                            No leads match your filter.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredLeads.map((lead) => {
                                        const idStr = String(lead.id);
                                        const isSelected = selectedIds.has(idStr);
                                        return (
                                            <tr
                                                key={lead.id}
                                                className={`transition-colors ${
                                                    isSelected
                                                        ? "bg-emerald-50/70 dark:bg-emerald-950/35 hover:bg-emerald-50 dark:hover:bg-emerald-950/50"
                                                        : "hover:bg-emerald-50/35 dark:hover:bg-slate-800/40"
                                                }`}
                                            >
                                                <td className="py-5 pl-6 pr-2">
                                                    <input
                                                        type="checkbox"
                                                        aria-label={`Select ${lead.fullName}`}
                                                        checked={isSelected}
                                                        onChange={() => toggleRow(idStr)}
                                                        className="h-4 w-4 rounded border-slate-300 dark:border-slate-600 text-emerald-600 accent-emerald-600 focus:ring-emerald-500 cursor-pointer"
                                                    />
                                                </td>
                                                <td className="py-5 px-4">
                                                    <div className="font-bold text-slate-900 dark:text-white">{lead.fullName}</div>
                                                    <div className="text-xs text-slate-500 dark:text-slate-400">
                                                        {lead.email} · <span className="font-mono">{lead.serialNumber}</span>
                                                    </div>
                                                </td>
                                                <td className="py-5 px-4">
                                                    <StatusChip status={lead.submittedRole} />
                                                </td>
                                                <td className="py-5 px-4 text-slate-600 dark:text-slate-300 text-xs">
                                                    {lead.selectedTutorName || "Unassigned"} · {lead.preferredTime || "—"}
                                                </td>
                                                <td className="py-5 px-4 text-slate-500 dark:text-slate-400 text-xs whitespace-nowrap">
                                                    {formatAbbreviatedDate(lead.createdAt)}
                                                </td>
                                                <td className="py-5 px-4">
                                                    <StatusChip status={lead.status} />
                                                </td>
                                                <td className="py-5 pl-4 pr-6 text-right">
                                                    <div className="inline-flex items-center gap-1">
                                                        <button
                                                            type="button"
                                                            onClick={() => void updateLeadStatus(lead.id, "Confirmed")}
                                                            className="p-2 rounded-lg text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 transition-colors cursor-pointer"
                                                            title="Mark Confirmed"
                                                        >
                                                            <CheckCircle2 size={17} />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => void updateLeadStatus(lead.id, "Archived")}
                                                            className="p-2 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/60 transition-colors cursor-pointer"
                                                            title="Archive Lead"
                                                        >
                                                            <Archive size={17} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>

                    {hasMore && (
                        <div className="p-4 border-t border-border flex justify-center">
                            <button
                                type="button"
                                disabled={loadingMore}
                                onClick={() => void loadNextCursorPage()}
                                className="rounded-full border border-border bg-card px-5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 cursor-pointer disabled:opacity-60 transition-colors"
                            >
                                {loadingMore ? "Loading..." : "Load Next Page (Cursor)"}
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
