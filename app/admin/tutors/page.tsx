"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
    Book,
    CheckCircle2,
    CreditCard,
    Eye,
    Globe,
    Mail,
    MapPin,
    PauseCircle,
    Phone,
    Plus,
    Send,
    Star,
    Trash2,
    User,
    X,
} from "lucide-react";
import { BulkActionBar } from "@/components/admin/BulkActionBar";
import { SortableHeader } from "@/components/admin/SortableHeader";
import { StatusChip } from "@/components/admin/StatusChip";
import { TableSearchBar } from "@/components/admin/TableSearchBar";
import { UnderlineTabs } from "@/components/admin/UnderlineTabs";
import { fetchWithTimeout } from "@/lib/http/fetchWithTimeout";
import type { TutorRecord } from "@/lib/services/tutorService";
import { formatAbbreviatedDate } from "@/lib/utils/formatDate";
import { compareValues, toggleSortState, type SortState } from "@/lib/utils/tableSort";

type TutorSortKey = "name" | "country" | "students" | "rating" | "hourlyRate" | "joinDate" | "status" | "serialNumber";

const STATUSES = ["All", "Active", "Pending Approval", "Inactive"] as const;

export default function TutorsPage() {
    const [tutors, setTutors] = useState<TutorRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [inviteFeedback, setInviteFeedback] = useState<string | null>(null);
    const [inviteBusyId, setInviteBusyId] = useState<number | null>(null);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);

    const [newTutor, setNewTutor] = useState({
        name: "",
        email: "",
        country: "",
        phoneNumber: "",
        address: "",
        cnic: "",
        courses: "",
        hourlyRate: "15",
        sendInvite: true,
    });

    const [selectedStatus, setSelectedStatus] = useState<string>("All");
    const [searchQuery, setSearchQuery] = useState("");
    const [sortState, setSortState] = useState<SortState<TutorSortKey>>({
        key: "students",
        direction: "desc",
    });
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
    const [bulkBusy, setBulkBusy] = useState(false);
    const [nextCursor, setNextCursor] = useState<string | null>(null);
    const [hasMore, setHasMore] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);

    useEffect(() => {
        void fetchTutors();
    }, []);

    const fetchTutors = async () => {
        setLoading(true);
        setErrorMessage(null);
        try {
            const res = await fetchWithTimeout("/api/tutors?paginated=1&limit=25");
            if (!res.ok) {
                const payload = await res.json().catch(() => null);
                setErrorMessage(payload?.error ?? "Unable to load tutors.");
                return;
            }
            const page = await res.json();
            setTutors(Array.isArray(page?.items) ? page.items : []);
            setNextCursor(page?.nextCursor ?? null);
            setHasMore(Boolean(page?.hasMore));
        } catch {
            setErrorMessage("Request timed out or failed while loading tutors.");
        } finally {
            setLoading(false);
        }
    };

    const loadNextCursorPage = async () => {
        if (!nextCursor || loadingMore) return;
        setLoadingMore(true);
        try {
            const res = await fetchWithTimeout(
                `/api/tutors?paginated=1&limit=25&cursor=${encodeURIComponent(nextCursor)}`
            );
            if (res.ok) {
                const page = await res.json();
                setTutors((prev) => [...prev, ...(page.items ?? [])]);
                setNextCursor(page.nextCursor ?? null);
                setHasMore(Boolean(page.hasMore));
            }
        } finally {
            setLoadingMore(false);
        }
    };

    const statusTabs = useMemo(
        () =>
            STATUSES.map((status) => ({
                id: status,
                label: status,
                count:
                    status === "All"
                        ? tutors.length
                        : tutors.filter((t) => t.status === status).length,
            })),
        [tutors]
    );

    const visibleTutors = useMemo(() => {
        let result = tutors;

        if (selectedStatus !== "All") {
            result = result.filter((t) => t.status === selectedStatus);
        }

        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase().trim();
            result = result.filter(
                (t) =>
                    t.name.toLowerCase().includes(query) ||
                    t.email.toLowerCase().includes(query) ||
                    (t.country ?? "").toLowerCase().includes(query) ||
                    (t.serialNumber ?? "").toLowerCase().includes(query)
            );
        }

        return [...result].sort((a, b) => {
            if (sortState.key === "joinDate") {
                const timeA = Date.parse(a.createdAt || a.joinDate || "") || 0;
                const timeB = Date.parse(b.createdAt || b.joinDate || "") || 0;
                return compareValues(timeA, timeB, sortState.direction);
            }
            return compareValues(a[sortState.key], b[sortState.key], sortState.direction);
        });
    }, [tutors, selectedStatus, searchQuery, sortState]);

    const allVisibleSelected =
        visibleTutors.length > 0 &&
        visibleTutors.every((t) => selectedIds.has(String(t.id)));

    const toggleSelectAll = () => {
        const next = new Set(selectedIds);
        if (allVisibleSelected) {
            visibleTutors.forEach((t) => next.delete(String(t.id)));
        } else {
            visibleTutors.forEach((t) => next.add(String(t.id)));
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

    const handleAddTutor = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMessage(null);

        if (!newTutor.name.trim() || !newTutor.email.trim() || !newTutor.country.trim()) {
            setErrorMessage("Please fill in all required tutor fields.");
            return;
        }

        try {
            const res = await fetchWithTimeout("/api/tutors", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...newTutor,
                    hourlyRate: Number(newTutor.hourlyRate) || 15,
                }),
            });

            const data = await res.json().catch(() => null);
            if (!res.ok) {
                setErrorMessage(data?.error ?? "Failed to save tutor.");
                return;
            }

            setTutors((prev) => [data.tutor, ...prev]);
            if (data?.inviteDispatch?.detail) {
                setInviteFeedback(data.inviteDispatch.detail);
            }
            setIsAddModalOpen(false);
            setNewTutor({
                name: "",
                email: "",
                country: "",
                phoneNumber: "",
                address: "",
                cnic: "",
                courses: "",
                hourlyRate: "15",
                sendInvite: true,
            });
        } catch {
            setErrorMessage("Request timed out while saving tutor.");
        }
    };

    const handleSendInvite = async (tutor: TutorRecord) => {
        setInviteBusyId(tutor.id);
        setErrorMessage(null);
        setInviteFeedback(null);
        try {
            const res = await fetchWithTimeout(`/api/tutors/${tutor.id}/invite`, {
                method: "POST",
                headers: {
                    "Idempotency-Key": `invite-ui-${tutor.id}-${Date.now()}`,
                },
            });
            const data = await res.json().catch(() => null);
            if (!res.ok) {
                setErrorMessage(data?.error ?? "Failed to send Brevo invite.");
                return;
            }
            if (data?.tutor) {
                setTutors((prev) => prev.map((t) => (t.id === tutor.id ? data.tutor : t)));
            }
            setInviteFeedback(data?.dispatch?.detail ?? `Brevo invite processed for ${tutor.email}.`);
        } catch {
            setErrorMessage("Request timed out while sending Brevo invite.");
        } finally {
            setInviteBusyId(null);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm("Are you sure you want to delete this tutor?")) return;
        setErrorMessage(null);
        try {
            const res = await fetchWithTimeout(`/api/tutors/${id}`, { method: "DELETE" });
            if (!res.ok) {
                const payload = await res.json().catch(() => null);
                setErrorMessage(payload?.error ?? "Failed to delete tutor.");
                return;
            }
            setTutors((prev) => prev.filter((t) => t.id !== id));
            setSelectedIds((prev) => {
                const next = new Set(prev);
                next.delete(String(id));
                return next;
            });
        } catch {
            setErrorMessage("Failed to delete tutor.");
        }
    };

    const runBulkAction = async (
        action: "delete" | "set_status",
        status?: "Active" | "Inactive"
    ) => {
        if (selectedIds.size === 0) return;
        if (action === "delete" && !confirm(`Delete ${selectedIds.size} selected tutor(s)?`)) {
            return;
        }

        setBulkBusy(true);
        setErrorMessage(null);
        const ids = Array.from(selectedIds);
        try {
            const res = await fetchWithTimeout("/api/tutors", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ids, action, status }),
            });
            if (!res.ok) {
                const payload = await res.json().catch(() => null);
                setErrorMessage(payload?.error ?? "Bulk update failed.");
                return;
            }

            if (action === "delete") {
                setTutors((prev) => prev.filter((t) => !selectedIds.has(String(t.id))));
            } else if (status) {
                setTutors((prev) =>
                    prev.map((t) => (selectedIds.has(String(t.id)) ? { ...t, status } : t))
                );
            }
            setSelectedIds(new Set());
        } catch {
            setErrorMessage("Request timed out while updating tutors.");
        } finally {
            setBulkBusy(false);
        }
    };

    return (
        <div className="space-y-6 relative h-full flex flex-col">
            <div className="flex flex-wrap justify-between items-center gap-4 shrink-0">
                <div>
                    <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">Tutors Management</h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        Manage qualified Quran tutors, review approvals, and track active classes.
                    </p>
                </div>
                <button
                    onClick={() => setIsAddModalOpen(true)}
                    className="bg-emerald-600 text-white px-5 py-2.5 min-h-[44px] rounded-xl hover:bg-emerald-700 transition-all active:scale-[0.98] flex items-center gap-2 font-semibold shadow-sm cursor-pointer"
                >
                    <Plus size={18} /> Invite Tutor
                </button>
            </div>

            {errorMessage && (
                <div className="flex items-center justify-between rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 px-4 py-3 text-sm text-rose-700 dark:text-rose-200">
                    <span>{errorMessage}</span>
                    <button
                        type="button"
                        onClick={() => setErrorMessage(null)}
                        className="text-rose-500 hover:text-rose-700 dark:hover:text-rose-300 cursor-pointer"
                        aria-label="Dismiss error"
                    >
                        <X size={16} />
                    </button>
                </div>
            )}

            {inviteFeedback && (
                <div className="flex items-center justify-between rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-200">
                    <span>{inviteFeedback}</span>
                    <button
                        type="button"
                        onClick={() => setInviteFeedback(null)}
                        className="text-emerald-500 hover:text-emerald-700 dark:hover:text-emerald-300 cursor-pointer"
                        aria-label="Dismiss notice"
                    >
                        <X size={16} />
                    </button>
                </div>
            )}

            <div className="space-y-4 shrink-0">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <TableSearchBar
                        value={searchQuery}
                        onChange={setSearchQuery}
                        placeholder="Search tutors by name, email, country, or serial..."
                    />
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                        Showing <span className="font-semibold text-slate-800 dark:text-slate-200">{visibleTutors.length}</span> of{" "}
                        <span className="font-semibold text-slate-800 dark:text-slate-200">{tutors.length}</span> tutors
                    </div>
                </div>

                <UnderlineTabs
                    tabs={statusTabs}
                    activeTab={selectedStatus}
                    onChange={setSelectedStatus}
                />
            </div>

            <BulkActionBar
                selectedCount={selectedIds.size}
                onClearSelection={() => setSelectedIds(new Set())}
                actions={[
                    {
                        id: "approve",
                        label: "Approve / Active",
                        icon: <CheckCircle2 size={14} />,
                        variant: "success",
                        disabled: bulkBusy,
                        onClick: () => void runBulkAction("set_status", "Active"),
                    },
                    {
                        id: "deactivate",
                        label: "Mark Inactive",
                        icon: <PauseCircle size={14} />,
                        variant: "default",
                        disabled: bulkBusy,
                        onClick: () => void runBulkAction("set_status", "Inactive"),
                    },
                    {
                        id: "delete",
                        label: "Delete Selected",
                        icon: <Trash2 size={14} />,
                        variant: "danger",
                        disabled: bulkBusy,
                        onClick: () => void runBulkAction("delete"),
                    },
                ]}
            />

            <div className="bg-card rounded-2xl shadow-xs border border-border flex-1 overflow-hidden flex flex-col">
                <div className="overflow-auto flex-1">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-slate-100/80 dark:bg-slate-800/80 border-b border-border sticky top-0 z-10 backdrop-blur-xs">
                            <tr>
                                <th className="py-4 pl-6 pr-2 w-10">
                                    <input
                                        type="checkbox"
                                        aria-label="Select all visible tutors"
                                        checked={allVisibleSelected}
                                        onChange={toggleSelectAll}
                                        className="h-4 w-4 rounded border-slate-300 dark:border-slate-600 text-emerald-600 accent-emerald-600 focus:ring-emerald-500 cursor-pointer"
                                    />
                                </th>
                                <th className="py-4 px-4">
                                    <SortableHeader
                                        label="Tutor"
                                        active={sortState.key === "name"}
                                        direction={sortState.direction}
                                        onClick={() => setSortState((s) => toggleSortState(s, "name"))}
                                    />
                                </th>
                                <th className="py-4 px-4">
                                    <SortableHeader
                                        label="Location"
                                        active={sortState.key === "country"}
                                        direction={sortState.direction}
                                        onClick={() => setSortState((s) => toggleSortState(s, "country"))}
                                    />
                                </th>
                                <th className="py-4 px-4">
                                    <SortableHeader
                                        label="Joined"
                                        active={sortState.key === "joinDate"}
                                        direction={sortState.direction}
                                        onClick={() => setSortState((s) => toggleSortState(s, "joinDate"))}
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
                                <th className="py-4 px-4 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                                    Brevo Invite
                                </th>
                                <th className="py-4 px-4 text-right">
                                    <SortableHeader
                                        label="Rate / Hr"
                                        align="right"
                                        active={sortState.key === "hourlyRate"}
                                        direction={sortState.direction}
                                        onClick={() => setSortState((s) => toggleSortState(s, "hourlyRate"))}
                                    />
                                </th>
                                <th className="py-4 px-4 text-right">
                                    <SortableHeader
                                        label="Students"
                                        align="right"
                                        active={sortState.key === "students"}
                                        direction={sortState.direction}
                                        onClick={() => setSortState((s) => toggleSortState(s, "students"))}
                                    />
                                </th>
                                <th className="py-4 px-4 text-right">
                                    <SortableHeader
                                        label="Rating"
                                        align="right"
                                        active={sortState.key === "rating"}
                                        direction={sortState.direction}
                                        onClick={() => setSortState((s) => toggleSortState(s, "rating"))}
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
                                    <td colSpan={10} className="py-12 text-center text-slate-500 dark:text-slate-400">
                                        Loading tutors...
                                    </td>
                                </tr>
                            ) : visibleTutors.length === 0 ? (
                                <tr>
                                    <td colSpan={10} className="py-12 text-center text-slate-500 dark:text-slate-400">
                                        No tutors match the current filter.
                                    </td>
                                </tr>
                            ) : (
                                visibleTutors.map((tutor) => {
                                    const idStr = String(tutor.id);
                                    const isSelected = selectedIds.has(idStr);
                                    return (
                                        <tr
                                            key={tutor.id}
                                            className={`transition-colors ${
                                                isSelected
                                                    ? "bg-emerald-50/70 dark:bg-emerald-950/35 hover:bg-emerald-50 dark:hover:bg-emerald-950/50"
                                                    : "hover:bg-emerald-50/35 dark:hover:bg-slate-800/40"
                                            }`}
                                        >
                                            <td className="py-5 pl-6 pr-2">
                                                <input
                                                    type="checkbox"
                                                    aria-label={`Select ${tutor.name}`}
                                                    checked={isSelected}
                                                    onChange={() => toggleRow(idStr)}
                                                    className="h-4 w-4 rounded border-slate-300 dark:border-slate-600 text-emerald-600 accent-emerald-600 focus:ring-emerald-500 cursor-pointer"
                                                />
                                            </td>
                                            <td className="py-5 px-4">
                                                <div className="flex items-center gap-3.5">
                                                    <div className="w-10 h-10 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 flex items-center justify-center font-bold border border-emerald-200/70 dark:border-emerald-800 shrink-0">
                                                        {tutor.name ? tutor.name.charAt(0).toUpperCase() : "?"}
                                                    </div>
                                                    <div>
                                                        <Link
                                                            href={`/admin/tutors/${tutor.id}`}
                                                            className="font-bold text-slate-900 dark:text-white hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors"
                                                        >
                                                            {tutor.name}
                                                        </Link>
                                                        <div className="text-xs text-slate-500 dark:text-slate-400">{tutor.email}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-5 px-4 text-slate-600 dark:text-slate-300">
                                                <div className="inline-flex items-center gap-1.5 text-xs font-medium">
                                                    <Globe size={14} className="text-emerald-600/70 dark:text-emerald-400/70" />
                                                    <span>{tutor.country || "—"}</span>
                                                </div>
                                            </td>
                                            <td className="py-5 px-4 text-slate-600 dark:text-slate-300 text-xs whitespace-nowrap">
                                                {formatAbbreviatedDate(tutor.joinDate || tutor.createdAt)}
                                            </td>
                                            <td className="py-5 px-4">
                                                <StatusChip status={tutor.status} />
                                            </td>
                                            <td className="py-5 px-4">
                                                <StatusChip status={tutor.inviteStatus ?? "Not Invited"} />
                                            </td>
                                            <td className="py-5 px-4 text-right font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                                                ${(tutor.hourlyRate ?? 15).toFixed(2)}
                                            </td>
                                            <td className="py-5 px-4 text-right font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                                                {(tutor.students ?? 0).toLocaleString()}
                                            </td>
                                            <td className="py-5 px-4 text-right font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                                                <span className="inline-flex items-center justify-end gap-1">
                                                    <Star size={13} className="text-amber-400 fill-amber-400" />
                                                    {(tutor.rating ?? 0).toFixed(1)}
                                                </span>
                                            </td>
                                            <td className="py-5 pl-4 pr-6 text-right">
                                                <div className="inline-flex items-center justify-end gap-1">
                                                    <button
                                                        type="button"
                                                        disabled={inviteBusyId === tutor.id}
                                                        onClick={() => void handleSendInvite(tutor)}
                                                        className="text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 p-2 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-950/60 transition-colors cursor-pointer disabled:opacity-50"
                                                        aria-label={`Send Brevo invite to ${tutor.name}`}
                                                        title="Send Brevo Email Invite"
                                                    >
                                                        <Send size={16} />
                                                    </button>
                                                    <Link
                                                        href={`/admin/tutors/${tutor.id}`}
                                                        className="text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 p-2 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-950/60 transition-colors"
                                                        aria-label={`View ${tutor.name}`}
                                                        title="View Profile"
                                                    >
                                                        <Eye size={17} />
                                                    </Link>
                                                    <button
                                                        type="button"
                                                        onClick={() => void handleDelete(tutor.id)}
                                                        className="text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 p-2 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/60 transition-colors cursor-pointer"
                                                        aria-label={`Delete ${tutor.name}`}
                                                        title="Delete"
                                                    >
                                                        <Trash2 size={17} />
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

            {isAddModalOpen && (
                <div
                    onClick={() => setIsAddModalOpen(false)}
                    className="fixed inset-0 bg-emerald-950/50 backdrop-blur-xs z-50 flex items-center justify-center p-4 qutor-animate-fade"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="qutor-animate-modal bg-card text-card-foreground border border-border rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden max-h-[90vh] overflow-y-auto"
                    >
                        <div className="p-5 sm:p-6 border-b border-border flex justify-between items-center sticky top-0 bg-card z-10">
                            <h3 className="font-bold text-lg sm:text-xl text-slate-900 dark:text-white">Invite New Tutor</h3>
                            <button
                                type="button"
                                onClick={() => setIsAddModalOpen(false)}
                                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                                aria-label="Close modal"
                            >
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleAddTutor} className="p-5 sm:p-6 space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Full Name *</label>
                                    <div className="relative">
                                        <User size={18} className="absolute left-3 top-3 text-slate-400" />
                                        <input
                                            required
                                            type="text"
                                            value={newTutor.name}
                                            onChange={(e) => setNewTutor({ ...newTutor, name: e.target.value })}
                                            className="w-full pl-10 pr-4 py-2.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                                            placeholder="e.g. Sheikh Ahmed"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Email Address *</label>
                                    <div className="relative">
                                        <Mail size={18} className="absolute left-3 top-3 text-slate-400" />
                                        <input
                                            required
                                            type="email"
                                            value={newTutor.email}
                                            onChange={(e) => setNewTutor({ ...newTutor, email: e.target.value })}
                                            className="w-full pl-10 pr-4 py-2.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                                            placeholder="tutor@example.com"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Phone Number</label>
                                    <div className="relative">
                                        <Phone size={18} className="absolute left-3 top-3 text-slate-400" />
                                        <input
                                            type="text"
                                            value={newTutor.phoneNumber}
                                            onChange={(e) => setNewTutor({ ...newTutor, phoneNumber: e.target.value })}
                                            className="w-full pl-10 pr-4 py-2.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                                            placeholder="+92 300 1234567"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">CNIC / ID Card No</label>
                                    <div className="relative">
                                        <CreditCard size={18} className="absolute left-3 top-3 text-slate-400" />
                                        <input
                                            type="text"
                                            value={newTutor.cnic}
                                            onChange={(e) => setNewTutor({ ...newTutor, cnic: e.target.value })}
                                            className="w-full pl-10 pr-4 py-2.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                                            placeholder="35202-1234567-1"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Country *</label>
                                    <div className="relative">
                                        <Globe size={18} className="absolute left-3 top-3 text-slate-400" />
                                        <input
                                            required
                                            type="text"
                                            value={newTutor.country}
                                            onChange={(e) => setNewTutor({ ...newTutor, country: e.target.value })}
                                            className="w-full pl-10 pr-4 py-2.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                                            placeholder="e.g. Egypt"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Courses (comma separated)</label>
                                    <div className="relative">
                                        <Book size={18} className="absolute left-3 top-3 text-slate-400" />
                                        <input
                                            type="text"
                                            value={newTutor.courses}
                                            onChange={(e) => setNewTutor({ ...newTutor, courses: e.target.value })}
                                            className="w-full pl-10 pr-4 py-2.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                                            placeholder="e.g. Hifz, Tajweed"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Residential Address</label>
                                <div className="relative">
                                    <MapPin size={18} className="absolute left-3 top-3 text-slate-400" />
                                    <textarea
                                        rows={3}
                                        value={newTutor.address}
                                        onChange={(e) => setNewTutor({ ...newTutor, address: e.target.value })}
                                        className="w-full pl-10 pr-4 py-2.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 resize-none"
                                        placeholder="Full address here..."
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Hourly Rate (USD)</label>
                                    <input
                                        type="number"
                                        min="1"
                                        max="500"
                                        value={newTutor.hourlyRate}
                                        onChange={(e) => setNewTutor({ ...newTutor, hourlyRate: e.target.value })}
                                        className="w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                                    />
                                </div>
                                <label className="flex items-center gap-2.5 pt-2 md:pt-5 text-sm font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={newTutor.sendInvite}
                                        onChange={(e) => setNewTutor({ ...newTutor, sendInvite: e.target.checked })}
                                        className="h-4 w-4 rounded border-slate-300 dark:border-slate-600 text-emerald-600 accent-emerald-600 focus:ring-emerald-500"
                                    />
                                    <span>Send invitation email via Brevo</span>
                                </label>
                            </div>

                            <div className="pt-4 flex flex-col-reverse sm:flex-row gap-3">
                                <button
                                    type="button"
                                    onClick={() => setIsAddModalOpen(false)}
                                    className="flex-1 py-2.5 min-h-[44px] border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-medium hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 py-2.5 min-h-[44px] bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-700 transition-all active:scale-[0.98] shadow-sm cursor-pointer"
                                >
                                    Invite Tutor
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
