"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
    Book,
    CheckCircle2,
    CreditCard,
    Eye,
    Mail,
    MapPin,
    PauseCircle,
    Pencil,
    Phone,
    Plus,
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
import type { StudentRecord } from "@/lib/services/studentService";
import { formatAbbreviatedDate } from "@/lib/utils/formatDate";
import { compareValues, toggleSortState, type SortState } from "@/lib/utils/tableSort";

type StudentSortKey = "serialNumber" | "name" | "course" | "joinDate" | "status" | "feeAmount" | "feeStatus";

const CATEGORIES = ["All", "Hifz", "Tajweed", "Arabic", "Islamic Studies", "Nazra Quran"] as const;

export default function StudentsPage() {
    const [students, setStudents] = useState<StudentRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);

    const [newStudent, setNewStudent] = useState({
        name: "",
        email: "",
        course: "",
        phoneNumber: "",
        address: "",
        cnic: "",
    });

    const [selectedCategory, setSelectedCategory] = useState<string>("All");
    const [searchQuery, setSearchQuery] = useState("");
    const [sortState, setSortState] = useState<SortState<StudentSortKey>>({
        key: "joinDate",
        direction: "desc",
    });
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
    const [bulkBusy, setBulkBusy] = useState(false);
    const [nextCursor, setNextCursor] = useState<string | null>(null);
    const [hasMore, setHasMore] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);

    useEffect(() => {
        void fetchStudents();
    }, []);

    const fetchStudents = async () => {
        setLoading(true);
        setErrorMessage(null);
        try {
            const res = await fetchWithTimeout("/api/students?paginated=1&limit=25");
            if (!res.ok) {
                const payload = await res.json().catch(() => null);
                setErrorMessage(payload?.error ?? "Unable to load students.");
                return;
            }
            const page = await res.json();
            setStudents(Array.isArray(page?.items) ? page.items : []);
            setNextCursor(page?.nextCursor ?? null);
            setHasMore(Boolean(page?.hasMore));
        } catch {
            setErrorMessage("Request timed out or failed while loading students.");
        } finally {
            setLoading(false);
        }
    };

    const loadNextCursorPage = async () => {
        if (!nextCursor || loadingMore) return;
        setLoadingMore(true);
        try {
            const res = await fetchWithTimeout(
                `/api/students?paginated=1&limit=25&cursor=${encodeURIComponent(nextCursor)}`
            );
            if (res.ok) {
                const page = await res.json();
                setStudents((prev) => [...prev, ...(page.items ?? [])]);
                setNextCursor(page.nextCursor ?? null);
                setHasMore(Boolean(page.hasMore));
            }
        } finally {
            setLoadingMore(false);
        }
    };

    const categoryTabs = useMemo(
        () =>
            CATEGORIES.map((cat) => ({
                id: cat,
                label: cat,
                count:
                    cat === "All"
                        ? students.length
                        : students.filter((s) => s.course === cat).length,
            })),
        [students]
    );

    const visibleStudents = useMemo(() => {
        let result = students;

        if (selectedCategory !== "All") {
            result = result.filter((s) => s.course === selectedCategory);
        }

        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase().trim();
            result = result.filter(
                (s) =>
                    s.name.toLowerCase().includes(query) ||
                    s.email.toLowerCase().includes(query) ||
                    (s.serialNumber ?? "").toLowerCase().includes(query) ||
                    (s.course ?? "").toLowerCase().includes(query)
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
    }, [students, selectedCategory, searchQuery, sortState]);

    const allVisibleSelected =
        visibleStudents.length > 0 &&
        visibleStudents.every((s) => selectedIds.has(String(s.id)));

    const toggleSelectAll = () => {
        if (allVisibleSelected) {
            const next = new Set(selectedIds);
            visibleStudents.forEach((s) => next.delete(String(s.id)));
            setSelectedIds(next);
        } else {
            const next = new Set(selectedIds);
            visibleStudents.forEach((s) => next.add(String(s.id)));
            setSelectedIds(next);
        }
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

    const handleAddStudent = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMessage(null);

        if (!newStudent.name.trim() || !newStudent.email.trim() || !newStudent.course) {
            setErrorMessage("Please fill in all required student fields.");
            return;
        }

        try {
            const res = await fetchWithTimeout("/api/students", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(newStudent),
            });

            const data = await res.json().catch(() => null);
            if (!res.ok) {
                setErrorMessage(data?.error ?? "Failed to save student.");
                return;
            }

            setStudents((prev) => [data.student, ...prev]);
            setIsAddModalOpen(false);
            setNewStudent({ name: "", email: "", course: "", phoneNumber: "", address: "", cnic: "" });
        } catch {
            setErrorMessage("Request timed out while saving student.");
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm("Are you sure you want to delete this student?")) return;
        setErrorMessage(null);
        try {
            const res = await fetchWithTimeout(`/api/students/${id}`, { method: "DELETE" });
            if (!res.ok) {
                const payload = await res.json().catch(() => null);
                setErrorMessage(payload?.error ?? "Failed to delete student.");
                return;
            }
            setStudents((prev) => prev.filter((s) => s.id !== id));
            setSelectedIds((prev) => {
                const next = new Set(prev);
                next.delete(String(id));
                return next;
            });
        } catch {
            setErrorMessage("Failed to delete student.");
        }
    };

    const runBulkAction = async (
        action: "delete" | "set_status" | "set_fee_status",
        value?: "Active" | "Inactive" | "Paid" | "Unpaid"
    ) => {
        if (selectedIds.size === 0) return;
        if (action === "delete" && !confirm(`Delete ${selectedIds.size} selected student(s)?`)) {
            return;
        }

        setBulkBusy(true);
        setErrorMessage(null);
        const ids = Array.from(selectedIds);
        const body =
            action === "set_fee_status"
                ? { ids, action, feeStatus: value }
                : { ids, action, status: value };
        try {
            const res = await fetchWithTimeout("/api/students", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
            });
            if (!res.ok) {
                const payload = await res.json().catch(() => null);
                setErrorMessage(payload?.error ?? "Bulk update failed.");
                return;
            }

            if (action === "delete") {
                setStudents((prev) => prev.filter((s) => !selectedIds.has(String(s.id))));
            } else if (action === "set_fee_status" && (value === "Paid" || value === "Unpaid")) {
                setStudents((prev) =>
                    prev.map((s) => (selectedIds.has(String(s.id)) ? { ...s, feeStatus: value } : s))
                );
            } else if (value) {
                setStudents((prev) =>
                    prev.map((s) => (selectedIds.has(String(s.id)) ? { ...s, status: value } : s))
                );
            }
            setSelectedIds(new Set());
        } catch {
            setErrorMessage("Request timed out while updating students.");
        } finally {
            setBulkBusy(false);
        }
    };

    return (
        <div className="space-y-6 relative h-full flex flex-col">
            <div className="flex flex-wrap justify-between items-center gap-4 shrink-0">
                <div>
                    <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">Students Management</h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        Manage enrolled students, filter by course, and run bulk updates.
                    </p>
                </div>
                <button
                    onClick={() => setIsAddModalOpen(true)}
                    className="bg-emerald-600 text-white px-5 py-2.5 min-h-[44px] rounded-xl hover:bg-emerald-700 transition-all active:scale-[0.98] flex items-center gap-2 font-semibold shadow-sm cursor-pointer"
                >
                    <Plus size={18} /> Add New Student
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

            {/* Emphasized Search + Simplified Underline Tabs */}
            <div className="space-y-4 shrink-0">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <TableSearchBar
                        value={searchQuery}
                        onChange={setSearchQuery}
                        placeholder="Search students by name, email, course, or serial..."
                    />
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                        Showing <span className="font-semibold text-slate-800 dark:text-slate-200">{visibleStudents.length}</span> of{" "}
                        <span className="font-semibold text-slate-800 dark:text-slate-200">{students.length}</span> students
                    </div>
                </div>

                <UnderlineTabs
                    tabs={categoryTabs}
                    activeTab={selectedCategory}
                    onChange={setSelectedCategory}
                />
            </div>

            <BulkActionBar
                selectedCount={selectedIds.size}
                onClearSelection={() => setSelectedIds(new Set())}
                actions={[
                    {
                        id: "mark-paid",
                        label: "Mark Fee Paid",
                        icon: <CheckCircle2 size={14} />,
                        variant: "success",
                        disabled: bulkBusy,
                        onClick: () => void runBulkAction("set_fee_status", "Paid"),
                    },
                    {
                        id: "mark-unpaid",
                        label: "Mark Fee Unpaid",
                        icon: <PauseCircle size={14} />,
                        variant: "default",
                        disabled: bulkBusy,
                        onClick: () => void runBulkAction("set_fee_status", "Unpaid"),
                    },
                    {
                        id: "activate",
                        label: "Mark Active",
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
                                        aria-label="Select all visible students"
                                        checked={allVisibleSelected}
                                        onChange={toggleSelectAll}
                                        className="h-4 w-4 rounded border-slate-300 dark:border-slate-600 text-emerald-600 accent-emerald-600 focus:ring-emerald-500 cursor-pointer"
                                    />
                                </th>
                                <th className="py-4 px-4">
                                    <SortableHeader
                                        label="Student"
                                        active={sortState.key === "name"}
                                        direction={sortState.direction}
                                        onClick={() => setSortState((s) => toggleSortState(s, "name"))}
                                    />
                                </th>
                                <th className="py-4 px-4">
                                    <SortableHeader
                                        label="Course"
                                        active={sortState.key === "course"}
                                        direction={sortState.direction}
                                        onClick={() => setSortState((s) => toggleSortState(s, "course"))}
                                    />
                                </th>
                                <th className="py-4 px-4 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                                    Contact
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
                                <th className="py-4 px-4">
                                    <SortableHeader
                                        label="Fee Status"
                                        active={sortState.key === "feeStatus"}
                                        direction={sortState.direction}
                                        onClick={() => setSortState((s) => toggleSortState(s, "feeStatus"))}
                                    />
                                </th>
                                <th className="py-4 px-4 text-right">
                                    <SortableHeader
                                        label="Fee ($)"
                                        align="right"
                                        active={sortState.key === "feeAmount"}
                                        direction={sortState.direction}
                                        onClick={() => setSortState((s) => toggleSortState(s, "feeAmount"))}
                                    />
                                </th>
                                <th className="py-4 px-4 text-right">
                                    <SortableHeader
                                        label="Serial #"
                                        align="right"
                                        active={sortState.key === "serialNumber"}
                                        direction={sortState.direction}
                                        onClick={() => setSortState((s) => toggleSortState(s, "serialNumber"))}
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
                                        Loading students...
                                    </td>
                                </tr>
                            ) : visibleStudents.length === 0 ? (
                                <tr>
                                    <td colSpan={10} className="py-12 text-center text-slate-500 dark:text-slate-400">
                                        No students match the current filter.
                                    </td>
                                </tr>
                            ) : (
                                visibleStudents.map((student) => {
                                    const idStr = String(student.id);
                                    const isSelected = selectedIds.has(idStr);
                                    return (
                                        <tr
                                            key={student.id}
                                            className={`transition-colors ${
                                                isSelected
                                                    ? "bg-emerald-50/70 dark:bg-emerald-950/35 hover:bg-emerald-50 dark:hover:bg-emerald-950/50"
                                                    : "hover:bg-emerald-50/35 dark:hover:bg-slate-800/40"
                                            }`}
                                        >
                                            <td className="py-5 pl-6 pr-2">
                                                <input
                                                    type="checkbox"
                                                    aria-label={`Select ${student.name}`}
                                                    checked={isSelected}
                                                    onChange={() => toggleRow(idStr)}
                                                    className="h-4 w-4 rounded border-slate-300 dark:border-slate-600 text-emerald-600 accent-emerald-600 focus:ring-emerald-500 cursor-pointer"
                                                />
                                            </td>
                                            <td className="py-5 px-4">
                                                <div className="flex items-center gap-3.5">
                                                    <div className="w-10 h-10 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 flex items-center justify-center font-bold border border-emerald-200/70 dark:border-emerald-800 shrink-0">
                                                        {student.name ? student.name.charAt(0).toUpperCase() : "?"}
                                                    </div>
                                                    <div>
                                                        <Link
                                                            href={`/admin/students/${student.id}`}
                                                            className="font-bold text-slate-900 dark:text-white hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors"
                                                        >
                                                            {student.name}
                                                        </Link>
                                                        <div className="text-xs text-slate-500 dark:text-slate-400">{student.email}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-5 px-4">
                                                <span className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-200 font-medium bg-slate-100/80 dark:bg-slate-800 px-2.5 py-1 rounded-lg text-xs">
                                                    <Book size={13} className="text-emerald-600 dark:text-emerald-400" />
                                                    {student.course}
                                                </span>
                                            </td>
                                            <td className="py-5 px-4 text-slate-600 dark:text-slate-300 text-xs tabular-nums">
                                                {student.phoneNumber || "—"}
                                            </td>
                                            <td className="py-5 px-4 text-slate-600 dark:text-slate-300 text-xs whitespace-nowrap">
                                                {formatAbbreviatedDate(student.joinDate || student.createdAt)}
                                            </td>
                                            <td className="py-5 px-4">
                                                <StatusChip status={student.status} />
                                            </td>
                                            <td className="py-5 px-4">
                                                <StatusChip status={student.feeStatus ?? "Unpaid"} />
                                            </td>
                                            <td className="py-5 px-4 text-right font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                                                ${(student.feeAmount ?? 85).toFixed(2)}
                                            </td>
                                            <td className="py-5 px-4 text-right font-mono text-xs font-medium text-slate-700 dark:text-slate-300 tabular-nums">
                                                {student.serialNumber || "—"}
                                            </td>
                                            <td className="py-5 pl-4 pr-6 text-right">
                                                <div className="inline-flex items-center justify-end gap-1">
                                                    <Link
                                                        href={`/admin/students/${student.id}`}
                                                        className="text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 p-2 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-950/60 transition-colors"
                                                        aria-label={`View ${student.name}`}
                                                        title="View Profile"
                                                    >
                                                        <Eye size={17} />
                                                    </Link>
                                                    <Link
                                                        href={`/admin/students/${student.id}`}
                                                        className="text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 p-2 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-950/60 transition-colors"
                                                        aria-label={`Edit ${student.name}`}
                                                        title="Edit Profile"
                                                    >
                                                        <Pencil size={16} />
                                                    </Link>
                                                    <button
                                                        type="button"
                                                        onClick={() => void handleDelete(student.id)}
                                                        className="text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 p-2 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/60 transition-colors cursor-pointer"
                                                        aria-label={`Delete ${student.name}`}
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
                            <h3 className="font-bold text-lg sm:text-xl text-slate-900 dark:text-white">Add New Student</h3>
                            <button
                                type="button"
                                onClick={() => setIsAddModalOpen(false)}
                                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                                aria-label="Close modal"
                            >
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleAddStudent} className="p-5 sm:p-6 space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Full Name *</label>
                                    <div className="relative">
                                        <User size={18} className="absolute left-3 top-3 text-slate-400" />
                                        <input
                                            required
                                            type="text"
                                            value={newStudent.name}
                                            onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })}
                                            className="w-full pl-10 pr-4 py-2.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                                            placeholder="e.g. Abdullah Khan"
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
                                            value={newStudent.email}
                                            onChange={(e) => setNewStudent({ ...newStudent, email: e.target.value })}
                                            className="w-full pl-10 pr-4 py-2.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                                            placeholder="student@example.com"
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
                                            value={newStudent.phoneNumber}
                                            onChange={(e) => setNewStudent({ ...newStudent, phoneNumber: e.target.value })}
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
                                            value={newStudent.cnic}
                                            onChange={(e) => setNewStudent({ ...newStudent, cnic: e.target.value })}
                                            className="w-full pl-10 pr-4 py-2.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                                            placeholder="35202-1234567-1"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Course *</label>
                                <div className="relative">
                                    <Book size={18} className="absolute left-3 top-3 text-slate-400" />
                                    <select
                                        required
                                        value={newStudent.course}
                                        onChange={(e) => setNewStudent({ ...newStudent, course: e.target.value })}
                                        className="w-full pl-10 pr-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 appearance-none bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                                    >
                                        <option value="">Select a course</option>
                                        <option value="Hifz">Hifz</option>
                                        <option value="Tajweed">Tajweed</option>
                                        <option value="Arabic">Arabic</option>
                                        <option value="Islamic Studies">Islamic Studies</option>
                                        <option value="Nazra Quran">Nazra Quran</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Residential Address</label>
                                <div className="relative">
                                    <MapPin size={18} className="absolute left-3 top-3 text-slate-400" />
                                    <textarea
                                        rows={3}
                                        value={newStudent.address}
                                        onChange={(e) => setNewStudent({ ...newStudent, address: e.target.value })}
                                        className="w-full pl-10 pr-4 py-2.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 resize-none"
                                        placeholder="Full address here..."
                                    />
                                </div>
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
                                    Add Student
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
