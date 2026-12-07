"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
    Calendar,
    CheckCircle2,
    Clock,
    FileCheck2,
    GraduationCap,
    Maximize2,
    Minimize2,
    Printer,
    Receipt,
    RefreshCw,
    ShieldCheck,
    Trash2,
} from "lucide-react";
import { SortableHeader } from "@/components/admin/SortableHeader";
import { StatusChip } from "@/components/admin/StatusChip";
import { TableSearchBar } from "@/components/admin/TableSearchBar";
import { UnderlineTabs } from "@/components/admin/UnderlineTabs";
import { QutorLogo } from "@/components/brand/QutorLogo";
import { fetchWithTimeout } from "@/lib/http/fetchWithTimeout";
import type {
    FeeVoucherPreview,
    FeeVoucherRecord,
    TutorMonthlyHoursItem,
} from "@/lib/services/feeVoucherService";
import { formatAbbreviatedDate, getCurrentAbbreviatedDate } from "@/lib/utils/formatDate";
import { compareValues, toggleSortState, type SortState } from "@/lib/utils/tableSort";

interface StudentOption {
    id: number;
    serialNumber: string;
    name: string;
    email: string;
    course: string;
    assignedTutorName?: string;
    feeAmount: number;
    feeStatus: string;
}

type VoucherTab = "All" | "Pending" | "Partial" | "Paid";
type VoucherSortKey = "voucherNumber" | "studentName" | "billingMonth" | "totalHours" | "totalFee" | "pendingFee" | "status";

function getCurrentYearMonth(): string {
    return new Date().toISOString().slice(0, 7);
}

function formatCurrentPrintDateTime(): string {
    const now = new Date();
    const datePart = formatAbbreviatedDate(now);
    const timePart = now.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
    });
    return `${datePart} · ${timePart}`;
}

interface AcademyBrandInfo {
    name: string;
    supportEmail: string;
    supportPhone: string;
}

export default function AdminFeeVouchersPage() {
    const [academy, setAcademy] = useState<AcademyBrandInfo>({
        name: "Qutor Academy",
        supportEmail: "support@qutor.com",
        supportPhone: "+92 300 1234567",
    });
    const [students, setStudents] = useState<StudentOption[]>([]);
    const [vouchers, setVouchers] = useState<FeeVoucherRecord[]>([]);
    const [selectedStudentId, setSelectedStudentId] = useState<string>("");
    const [billingMonth, setBillingMonth] = useState<string>("");

    const [preview, setPreview] = useState<FeeVoucherPreview | null>(null);
    const [activeIssuedVoucher, setActiveIssuedVoucher] = useState<FeeVoucherRecord | null>(null);
    const preserveIssuedOnNextLoadRef = useRef(false);

    const [a4LayoutMode, setA4LayoutMode] = useState<"standard" | "compact">("standard");
    const [fullWidthA4Preview, setFullWidthA4Preview] = useState(false);
    const [printedAtLabel, setPrintedAtLabel] = useState<string>("—");
    const [clientIssuedDate, setClientIssuedDate] = useState<string>("—");

    const [billingBasis, setBillingBasis] = useState<"monthly" | "hourly">("monthly");
    const [totalHoursInput, setTotalHoursInput] = useState<string>("0");
    const [totalFeeInput, setTotalFeeInput] = useState<string>("0");
    const [submittedFeeInput, setSubmittedFeeInput] = useState<string>("0");
    const [signatureName, setSignatureName] = useState<string>("Master Admin · Accounts");
    const [dueDateInput, setDueDateInput] = useState<string>("");
    const [notesInput, setNotesInput] = useState<string>("");

    const [loading, setLoading] = useState(true);
    const [loadingPreview, setLoadingPreview] = useState(false);
    const [issuing, setIssuing] = useState(false);
    const [busyId, setBusyId] = useState<string | null>(null);
    const [feedback, setFeedback] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const [statusTab, setStatusTab] = useState<VoucherTab>("All");
    const [searchQuery, setSearchQuery] = useState("");
    const [sortState, setSortState] = useState<SortState<VoucherSortKey>>({
        key: "voucherNumber",
        direction: "desc",
    });

    const loadInitial = useCallback(async () => {
        setLoading(true);
        try {
            const res = await fetchWithTimeout("/api/admin/fee-vouchers");
            if (res.ok) {
                const json = await res.json();
                const studentList = Array.isArray(json.students) ? (json.students as StudentOption[]) : [];
                setStudents(studentList);
                setVouchers(Array.isArray(json.vouchers) ? (json.vouchers as FeeVoucherRecord[]) : []);
                if (json.academy && typeof json.academy === "object") {
                    setAcademy((prev) => ({
                        name: json.academy.name || prev.name,
                        supportEmail: json.academy.supportEmail || prev.supportEmail,
                        supportPhone: json.academy.supportPhone || prev.supportPhone,
                    }));
                }
                setSelectedStudentId((prev) => prev || (studentList[0] ? String(studentList[0].id) : ""));
                if (json.defaultMonth && typeof json.defaultMonth === "string") {
                    setBillingMonth((prev) => prev || json.defaultMonth);
                }
            }
        } catch {
            setError("Request timed out while loading students and fee vouchers.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        setPrintedAtLabel(formatCurrentPrintDateTime());
        setClientIssuedDate(getCurrentAbbreviatedDate());
        setBillingMonth((prev) => prev || getCurrentYearMonth());
        void loadInitial();
    }, [loadInitial]);

    const loadPreviewForStudent = useCallback(
        async (studentId: string, month: string) => {
            if (!studentId || !month) return;
            setLoadingPreview(true);
            setError(null);
            try {
                const res = await fetchWithTimeout(
                    `/api/admin/fee-vouchers?studentId=${encodeURIComponent(studentId)}&month=${encodeURIComponent(month)}`
                );
                const json = await res.json().catch(() => null);
                if (!res.ok) {
                    setError(json?.error ?? "Unable to calculate student monthly fee preview.");
                    return;
                }
                const nextPreview = json.preview as FeeVoucherPreview;
                setPreview(nextPreview);
                if (preserveIssuedOnNextLoadRef.current) {
                    preserveIssuedOnNextLoadRef.current = false;
                } else {
                    setActiveIssuedVoucher(null);
                    setTotalHoursInput(String(nextPreview.totalHours));
                    const chosenFee =
                        billingBasis === "hourly" && nextPreview.hourlyCalculatedFee > 0
                            ? nextPreview.hourlyCalculatedFee
                            : nextPreview.recommendedTotalFee;
                    setTotalFeeInput(String(chosenFee));
                    setSubmittedFeeInput(String(nextPreview.submittedFee));
                    setDueDateInput(formatAbbreviatedDate(`${month}-15T00:00:00.000Z`));
                }
                if (Array.isArray(json.vouchers)) {
                    setVouchers(json.vouchers as FeeVoucherRecord[]);
                }
            } catch {
                setError("Request timed out while calculating monthly tutor hours & fee.");
            } finally {
                setLoadingPreview(false);
            }
        },
        [billingBasis]
    );

    useEffect(() => {
        if (selectedStudentId && billingMonth) {
            void loadPreviewForStudent(selectedStudentId, billingMonth);
        }
    }, [selectedStudentId, billingMonth, loadPreviewForStudent]);

    const handleBasisChange = (basis: "monthly" | "hourly") => {
        setBillingBasis(basis);
        if (!preview) return;
        const nextTotal =
            basis === "hourly" && preview.hourlyCalculatedFee > 0
                ? preview.hourlyCalculatedFee
                : preview.recommendedTotalFee;
        setTotalFeeInput(String(nextTotal));
        setActiveIssuedVoucher(null);
    };

    const parsedTotalHours = Math.max(0, Number(totalHoursInput) || 0);
    const parsedTotalFee = Math.max(0, Number(totalFeeInput) || 0);
    const parsedSubmittedFee = Math.max(0, Number(submittedFeeInput) || 0);
    const computedPendingFee = Math.max(
        0,
        Math.round(((parsedTotalFee - parsedSubmittedFee) + Number.EPSILON) * 100) / 100
    );
    const computedStatus: "Paid" | "Partial" | "Pending" =
        parsedTotalFee <= 0 || parsedSubmittedFee >= parsedTotalFee
            ? "Paid"
            : parsedSubmittedFee > 0
              ? "Partial"
              : "Pending";

    const handleIssueVoucher = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedStudentId) {
            setError("Please select a student first.");
            return;
        }
        setIssuing(true);
        setError(null);
        setFeedback(null);
        try {
            const res = await fetchWithTimeout("/api/admin/fee-vouchers", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    studentId: selectedStudentId,
                    billingMonth,
                    billingBasis,
                    totalHours: parsedTotalHours,
                    totalFee: parsedTotalFee,
                    submittedFee: parsedSubmittedFee,
                    signatureName: signatureName.trim() || "Master Admin",
                    dueDate: dueDateInput.trim() || undefined,
                    notes: notesInput.trim() || undefined,
                }),
            });
            const json = await res.json().catch(() => null);
            if (!res.ok) {
                setError(json?.error ?? "Failed to issue fee voucher.");
                return;
            }
            const issued = json.voucher as FeeVoucherRecord;
            setActiveIssuedVoucher(issued);
            setVouchers((prev) => [issued, ...prev]);
            setFeedback(
                `Fee voucher ${issued.voucherNumber} issued for ${issued.studentName} (${issued.billingMonthLabel}).`
            );
        } catch {
            setError("Request timed out while saving fee voucher.");
        } finally {
            setIssuing(false);
        }
    };

    const handleMarkPaid = async (voucher: FeeVoucherRecord) => {
        setBusyId(voucher.id);
        setError(null);
        setFeedback(null);
        try {
            const res = await fetchWithTimeout(`/api/admin/fee-vouchers/${voucher.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action: "mark_paid" }),
            });
            const json = await res.json().catch(() => null);
            if (!res.ok) {
                setError(json?.error ?? "Failed to mark voucher paid.");
                return;
            }
            const updated = json.voucher as FeeVoucherRecord;
            setVouchers((prev) => prev.map((v) => (v.id === updated.id ? updated : v)));
            if (activeIssuedVoucher?.id === updated.id) {
                setActiveIssuedVoucher(updated);
                setSubmittedFeeInput(String(updated.submittedFee));
            }
            setFeedback(`Voucher ${updated.voucherNumber} marked as Paid.`);
        } finally {
            setBusyId(null);
        }
    };

    const handleDeleteVoucher = async (voucher: FeeVoucherRecord) => {
        setBusyId(voucher.id);
        setError(null);
        setFeedback(null);
        try {
            const res = await fetchWithTimeout(`/api/admin/fee-vouchers/${voucher.id}`, {
                method: "DELETE",
            });
            if (res.ok) {
                setVouchers((prev) => prev.filter((v) => v.id !== voucher.id));
                if (activeIssuedVoucher?.id === voucher.id) {
                    setActiveIssuedVoucher(null);
                }
                setFeedback(`Deleted voucher ${voucher.voucherNumber}.`);
            }
        } finally {
            setBusyId(null);
        }
    };

    const handlePrintVoucher = () => {
        setPrintedAtLabel(formatCurrentPrintDateTime());
        requestAnimationFrame(() => {
            window.print();
        });
    };

    const handleLoadSavedVoucherForPrint = (voucher: FeeVoucherRecord) => {
        if (
            voucher.studentId !== selectedStudentId ||
            voucher.billingMonth !== billingMonth
        ) {
            preserveIssuedOnNextLoadRef.current = true;
        }
        setActiveIssuedVoucher(voucher);
        setSelectedStudentId(voucher.studentId);
        setBillingMonth(voucher.billingMonth);
        setTotalHoursInput(String(voucher.totalHours));
        setTotalFeeInput(String(voucher.totalFee));
        setSubmittedFeeInput(String(voucher.submittedFee));
        setSignatureName(voucher.signatureName);
        setDueDateInput(voucher.dueDate);
        setNotesInput(voucher.notes ?? "");
        setPrintedAtLabel(formatCurrentPrintDateTime());
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const statusTabs = useMemo(
        () => [
            { id: "All" as const, label: "All Vouchers", count: vouchers.length },
            { id: "Pending" as const, label: "Pending", count: vouchers.filter((v) => v.status === "Pending").length },
            { id: "Partial" as const, label: "Partial", count: vouchers.filter((v) => v.status === "Partial").length },
            { id: "Paid" as const, label: "Paid", count: vouchers.filter((v) => v.status === "Paid").length },
        ],
        [vouchers]
    );

    const visibleVouchers = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        const filtered = vouchers.filter((v) => {
            if (statusTab !== "All" && v.status !== statusTab) return false;
            if (!q) return true;
            return (
                v.voucherNumber.toLowerCase().includes(q) ||
                v.studentName.toLowerCase().includes(q) ||
                v.studentSerial.toLowerCase().includes(q) ||
                v.tutorNames.toLowerCase().includes(q) ||
                v.billingMonthLabel.toLowerCase().includes(q)
            );
        });
        return [...filtered].sort((a, b) =>
            compareValues(a[sortState.key], b[sortState.key], sortState.direction)
        );
    }, [vouchers, statusTab, searchQuery, sortState]);

    // Data displayed inside the live Official Fee Voucher sheet
    const displayVoucher = activeIssuedVoucher;
    const voucherNumberLabel = displayVoucher?.voucherNumber ?? "DRAFT-PREVIEW";
    const voucherStudentName = displayVoucher?.studentName ?? preview?.studentName ?? "Select a Student";
    const voucherStudentSerial = displayVoucher?.studentSerial ?? preview?.studentSerial ?? "—";
    const voucherStudentEmail = displayVoucher?.studentEmail ?? preview?.studentEmail ?? "—";
    const voucherCourse = displayVoucher?.course ?? preview?.course ?? "—";
    const voucherMonthLabel = displayVoucher?.billingMonthLabel ?? preview?.billingMonthLabel ?? billingMonth;
    const voucherTutorNames = displayVoucher?.tutorNames ?? preview?.tutorNames ?? "—";
    const voucherBreakdown: TutorMonthlyHoursItem[] =
        displayVoucher?.tutorBreakdown ?? preview?.tutorBreakdown ?? [];
    const voucherTotalHours = displayVoucher ? displayVoucher.totalHours : parsedTotalHours;
    const voucherTotalFee = displayVoucher ? displayVoucher.totalFee : parsedTotalFee;
    const voucherSubmittedFee = displayVoucher ? displayVoucher.submittedFee : parsedSubmittedFee;
    const voucherPendingFee = displayVoucher ? displayVoucher.pendingFee : computedPendingFee;
    const voucherStatus = displayVoucher ? displayVoucher.status : computedStatus;
    const voucherSignature = displayVoucher?.signatureName ?? signatureName;
    const voucherDueDate = displayVoucher?.dueDate ?? dueDateInput;
    const voucherIssuedAt = displayVoucher?.issuedAt ?? clientIssuedDate;
    const voucherNotes = displayVoucher?.notes ?? notesInput;

    return (
        <div className="space-y-6">
            {/* Page Header (hidden when printing) */}
            <div className="flex flex-wrap justify-between items-center gap-4 no-print">
                <div>
                    <h1 className="text-2xl font-bold flex items-center gap-2 text-slate-900 dark:text-white">
                        <Receipt className="text-emerald-600" /> Monthly Student Fee Vouchers
                    </h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        Select a student and billing month to auto-detect teachers, monthly class hours, submitted fee, pending balance, and print a signed fee voucher.
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1 text-xs font-semibold">
                        <button
                            type="button"
                            onClick={() => setA4LayoutMode("standard")}
                            className={`px-2.5 py-1.5 rounded-lg cursor-pointer transition-colors ${
                                a4LayoutMode === "standard"
                                    ? "bg-emerald-600 text-white"
                                    : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                            }`}
                        >
                            A4 Standard
                        </button>
                        <button
                            type="button"
                            onClick={() => setA4LayoutMode("compact")}
                            className={`px-2.5 py-1.5 rounded-lg cursor-pointer transition-colors ${
                                a4LayoutMode === "compact"
                                    ? "bg-emerald-600 text-white"
                                    : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                            }`}
                        >
                            A4 Compact
                        </button>
                    </div>
                    <button
                        type="button"
                        onClick={() => setFullWidthA4Preview((v) => !v)}
                        className="hidden xl:inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-bold cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                        {fullWidthA4Preview ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                        {fullWidthA4Preview ? "Split View" : "Full A4 Preview"}
                    </button>
                    <button
                        type="button"
                        onClick={() => void loadInitial()}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-bold cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                        <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Refresh
                    </button>
                    <button
                        type="button"
                        onClick={handlePrintVoucher}
                        className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 text-xs font-bold shadow-sm cursor-pointer"
                    >
                        <Printer size={15} /> Print A4 Fee Bill
                    </button>
                </div>
            </div>

            {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 no-print">
                    {error}
                </div>
            )}
            {feedback && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 flex items-center gap-2 no-print">
                    <CheckCircle2 size={16} /> {feedback}
                </div>
            )}

            <div className={`grid gap-6 items-start ${fullWidthA4Preview ? "grid-cols-1" : "xl:grid-cols-12"} print:block`}>
                {/* Left Column: Auto-Select Generator Controls (no-print) */}
                <form
                    onSubmit={handleIssueVoucher}
                    className={`${fullWidthA4Preview ? "" : "xl:col-span-5"} bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-xs no-print`}
                >
                    <div className="flex items-center justify-between">
                        <h2 className="font-bold text-lg text-slate-900 dark:text-white flex items-center gap-2">
                            <FileCheck2 size={18} className="text-emerald-600" /> Auto-Generate Voucher
                        </h2>
                        {loadingPreview && (
                            <span className="text-xs font-medium text-emerald-600 animate-pulse">
                                Calculating hours &amp; fee...
                            </span>
                        )}
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3">
                        <div className="sm:col-span-2">
                            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                                Select Student (Auto-loads Tutor &amp; Hours)
                            </label>
                            <select
                                value={selectedStudentId}
                                onChange={(e) => setSelectedStudentId(e.target.value)}
                                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm font-medium"
                            >
                                {students.length === 0 && <option value="">No students found</option>}
                                {students.map((st) => (
                                    <option key={st.id} value={String(st.id)}>
                                        {st.name} ({st.serialNumber}) — {st.course}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                                Billing Month
                            </label>
                            <input
                                type="month"
                                value={billingMonth}
                                onChange={(e) => setBillingMonth(e.target.value)}
                                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                                Due Date
                            </label>
                            <input
                                type="text"
                                value={dueDateInput}
                                onChange={(e) => {
                                    setDueDateInput(e.target.value);
                                    setActiveIssuedVoucher(null);
                                }}
                                placeholder="e.g. 15 Dec 2026"
                                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                            />
                        </div>
                    </div>

                    {/* Auto-Detected Monthly Tutors & Hours Summary */}
                    {preview && (
                        <div className="rounded-xl border border-emerald-200/80 dark:border-emerald-900 bg-emerald-50/60 dark:bg-emerald-950/30 p-3.5 space-y-2">
                            <div className="flex items-center justify-between text-xs font-bold text-emerald-900 dark:text-emerald-200">
                                <span className="flex items-center gap-1.5">
                                    <GraduationCap size={15} className="text-emerald-600" />
                                    Teachers in {preview.billingMonthLabel}
                                </span>
                                <span className="tabular-nums">
                                    {preview.totalClasses} classes · {preview.totalHours} hrs
                                </span>
                            </div>
                            {preview.tutorBreakdown.length === 0 ? (
                                <p className="text-xs text-slate-600 dark:text-slate-300">
                                    No booked classes found for {preview.billingMonthLabel}. Assigned tutor:{" "}
                                    <strong>{preview.assignedTutorName}</strong>
                                </p>
                            ) : (
                                <div className="space-y-1.5">
                                    {preview.tutorBreakdown.map((t) => (
                                        <div
                                            key={t.tutorId}
                                            className="flex items-center justify-between text-xs bg-white/80 dark:bg-slate-900/70 rounded-lg px-2.5 py-1.5 border border-emerald-100 dark:border-emerald-900/50"
                                        >
                                            <div>
                                                <span className="font-bold text-slate-900 dark:text-white">
                                                    {t.tutorName}
                                                </span>
                                                <span className="text-slate-500 ml-1.5">
                                                    ({t.completedClasses} done, {t.scheduledClasses} scheduled)
                                                </span>
                                            </div>
                                            <div className="font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                                                {t.totalHours}h · ${t.estimatedClassFee.toFixed(2)}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Fee Basis Switcher */}
                    <div>
                        <label className="block text-xs font-semibold uppercase text-slate-500 mb-1.5">
                            Fee Calculation Basis
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                            <button
                                type="button"
                                onClick={() => handleBasisChange("monthly")}
                                className={`px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                                    billingBasis === "monthly"
                                        ? "bg-emerald-600 text-white border-emerald-600"
                                        : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                                }`}
                            >
                                Monthly Plan (${preview?.monthlyPlanFee ?? 0})
                            </button>
                            <button
                                type="button"
                                onClick={() => handleBasisChange("hourly")}
                                className={`px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                                    billingBasis === "hourly"
                                        ? "bg-emerald-600 text-white border-emerald-600"
                                        : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                                }`}
                            >
                                Hourly Rate (${preview?.hourlyCalculatedFee ?? 0})
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                        <div>
                            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                                Total Hours
                            </label>
                            <input
                                type="number"
                                step="0.25"
                                min={0}
                                value={totalHoursInput}
                                onChange={(e) => {
                                    setTotalHoursInput(e.target.value);
                                    setActiveIssuedVoucher(null);
                                }}
                                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm font-bold tabular-nums"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                                Total Fee ($)
                            </label>
                            <input
                                type="number"
                                step="0.01"
                                min={0}
                                value={totalFeeInput}
                                onChange={(e) => {
                                    setTotalFeeInput(e.target.value);
                                    setActiveIssuedVoucher(null);
                                }}
                                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm font-bold tabular-nums"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                                Submitted ($)
                            </label>
                            <input
                                type="number"
                                step="0.01"
                                min={0}
                                value={submittedFeeInput}
                                onChange={(e) => {
                                    setSubmittedFeeInput(e.target.value);
                                    setActiveIssuedVoucher(null);
                                }}
                                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm font-bold tabular-nums text-emerald-700 dark:text-emerald-400"
                            />
                        </div>
                    </div>

                    <div className="flex items-center justify-between rounded-xl bg-slate-50 dark:bg-slate-800/70 px-4 py-2.5 text-xs">
                        <span className="font-semibold text-slate-600 dark:text-slate-300">
                            Auto Pending Fee Balance:
                        </span>
                        <span
                            className={`text-base font-extrabold tabular-nums ${
                                computedPendingFee > 0 ? "text-rose-600" : "text-emerald-600"
                            }`}
                        >
                            ${computedPendingFee.toFixed(2)} ({computedStatus})
                        </span>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                                Authorized Signature Name
                            </label>
                            <input
                                type="text"
                                value={signatureName}
                                onChange={(e) => {
                                    setSignatureName(e.target.value);
                                    setActiveIssuedVoucher(null);
                                }}
                                placeholder="e.g. Principal / Accounts"
                                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                                Remarks / Note (Optional)
                            </label>
                            <input
                                type="text"
                                value={notesInput}
                                onChange={(e) => {
                                    setNotesInput(e.target.value);
                                    setActiveIssuedVoucher(null);
                                }}
                                placeholder="e.g. JazzCash due by 15th"
                                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={issuing || !selectedStudentId}
                        className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 text-sm font-bold shadow-sm cursor-pointer disabled:opacity-60 transition-colors"
                    >
                        {issuing ? "Saving Voucher..." : "Save & Issue Official Fee Voucher"}
                    </button>
                </form>

                {/* Right Column: Official A4 Printable Fee Voucher Sheet */}
                <div
                    className={`${
                        fullWidthA4Preview ? "w-full max-w-[210mm] mx-auto" : "xl:col-span-7"
                    } a4-voucher-sheet bg-white text-slate-900 rounded-2xl border-2 border-emerald-800/20 shadow-md overflow-hidden print:border print:border-slate-300`}
                >
                    {/* Top Gold Accent Bar */}
                    <div className="h-1.5 bg-gradient-to-r from-amber-500 via-amber-300 to-amber-500" />

                    {/* Voucher Header Banner with Custom Vector Academy Logo */}
                    <div
                        className={`bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-800 text-white flex flex-wrap justify-between items-center gap-4 ${
                            a4LayoutMode === "compact" ? "px-6 py-4" : "px-7 py-5"
                        }`}
                    >
                        <div className="flex items-center gap-3.5">
                            <QutorLogo size={a4LayoutMode === "compact" ? 48 : 56} className="shrink-0 drop-shadow-sm" />
                            <div>
                                <div className="flex items-center gap-2">
                                    <span className="text-lg sm:text-xl font-extrabold tracking-tight">
                                        {academy.name}
                                    </span>
                                    <span className="rounded-full bg-amber-400/20 border border-amber-300/40 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-200">
                                        A4 Official Bill
                                    </span>
                                </div>
                                <div className="text-xs text-emerald-100 font-medium mt-0.5">
                                    Official Monthly Student Tuition Fee Voucher
                                </div>
                                <div className="text-[11px] text-emerald-200/90 mt-0.5">
                                    {academy.supportEmail} · {academy.supportPhone}
                                </div>
                            </div>
                        </div>
                        <div className="text-right bg-white/10 border border-white/15 rounded-xl px-4 py-2.5">
                            <div className="text-[10px] uppercase tracking-widest text-amber-200 font-bold">
                                Voucher No.
                            </div>
                            <div className="font-mono text-base font-extrabold tracking-wide">
                                {voucherNumberLabel}
                            </div>
                            <div className="text-[11px] text-emerald-100 mt-0.5">
                                Issued: <strong>{voucherIssuedAt}</strong>
                            </div>
                        </div>
                    </div>

                    <div className={a4LayoutMode === "compact" ? "p-5 space-y-4" : "p-6 sm:p-7 space-y-5"}>
                        {/* Student & Billing / Print Date Meta Grid */}
                        <div className="grid sm:grid-cols-2 gap-4 bg-slate-50/90 rounded-xl p-4 border border-slate-200/90 text-sm">
                            <div className="space-y-1.5">
                                <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                                    Bill To — Student Information
                                </div>
                                <div className="font-extrabold text-base text-slate-900">
                                    {voucherStudentName}{" "}
                                    <span className="font-mono text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-md px-1.5 py-0.5 ml-1">
                                        {voucherStudentSerial}
                                    </span>
                                </div>
                                <div className="text-xs text-slate-600">{voucherStudentEmail}</div>
                                <div className="text-xs text-slate-700">
                                    Enrolled Course: <span className="font-semibold text-slate-900">{voucherCourse}</span>
                                </div>
                            </div>

                            <div className="space-y-1.5 sm:text-right">
                                <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                                    Billing Period &amp; Print Date
                                </div>
                                <div className="font-extrabold text-base text-slate-900">
                                    Billing Month: {voucherMonthLabel}
                                </div>
                                <div className="text-xs text-slate-600">
                                    Due Date: <span className="font-semibold text-slate-900">{voucherDueDate || "—"}</span>
                                </div>
                                <div className="text-xs text-slate-700 inline-flex items-center gap-1 sm:justify-end">
                                    <Calendar size={12} className="text-emerald-700" />
                                    <span>Printed On:</span>
                                    <strong className="text-slate-900 tabular-nums">{printedAtLabel}</strong>
                                </div>
                                <div className="flex sm:justify-end pt-0.5">
                                    <StatusChip status={voucherStatus} />
                                </div>
                            </div>
                        </div>

                        {/* Tutor & Monthly Hours Breakdown */}
                        <div className="space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                                    <Clock size={14} className="text-emerald-600" />
                                    Monthly Teacher &amp; Class Hours Breakdown
                                </h3>
                                <span className="text-xs font-semibold text-slate-600">
                                    Tutor(s): <strong className="text-slate-900">{voucherTutorNames}</strong>
                                </span>
                            </div>

                            <div className="border border-slate-200 rounded-xl overflow-hidden">
                                <table className="w-full text-left border-collapse text-xs">
                                    <thead className="bg-slate-100 text-slate-600 uppercase">
                                        <tr>
                                            <th className="py-2.5 pl-4 pr-3">Tutor Name</th>
                                            <th className="py-2.5 px-3">Course(s)</th>
                                            <th className="py-2.5 px-3 text-right">Classes</th>
                                            <th className="py-2.5 px-3 text-right">Hours Taught</th>
                                            <th className="py-2.5 pl-3 pr-4 text-right">Hourly Est.</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {voucherBreakdown.length === 0 ? (
                                            <tr>
                                                <td colSpan={5} className="py-4 px-4 text-center text-slate-500">
                                                    Assigned Tutor: <strong>{voucherTutorNames}</strong> · Monthly Hours:{" "}
                                                    <strong>{voucherTotalHours}h</strong>
                                                </td>
                                            </tr>
                                        ) : (
                                            voucherBreakdown.map((row) => (
                                                <tr key={row.tutorId}>
                                                    <td className="py-2.5 pl-4 pr-3 font-bold text-slate-900">
                                                        {row.tutorName}
                                                    </td>
                                                    <td className="py-2.5 px-3 text-slate-600">
                                                        {row.courses.join(", ") || voucherCourse}
                                                    </td>
                                                    <td className="py-2.5 px-3 text-right tabular-nums">
                                                        {row.totalClasses}
                                                    </td>
                                                    <td className="py-2.5 px-3 text-right font-bold tabular-nums text-emerald-700">
                                                        {row.totalHours} hrs
                                                    </td>
                                                    <td className="py-2.5 pl-3 pr-4 text-right tabular-nums text-slate-700">
                                                        ${row.estimatedClassFee.toFixed(2)}
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                    <tfoot className="bg-emerald-50/80 border-t border-emerald-200 font-bold text-slate-900">
                                        <tr>
                                            <td colSpan={3} className="py-2.5 pl-4 pr-3">
                                                Total Monthly Teaching Hours
                                            </td>
                                            <td className="py-2.5 px-3 text-right tabular-nums text-emerald-800">
                                                {voucherTotalHours} hrs
                                            </td>
                                            <td className="py-2.5 pl-3 pr-4 text-right tabular-nums">
                                                —
                                            </td>
                                        </tr>
                                    </tfoot>
                                </table>
                            </div>
                        </div>

                        {/* Financial Totals Summary */}
                        <div className="grid sm:grid-cols-3 gap-3">
                            <div className="rounded-xl border border-slate-200 p-3.5 bg-slate-50/80">
                                <div className="text-[11px] font-bold uppercase text-slate-500">
                                    Total Monthly Fee
                                </div>
                                <div className="text-2xl font-extrabold text-slate-900 tabular-nums mt-0.5">
                                    ${voucherTotalFee.toFixed(2)}
                                </div>
                            </div>
                            <div className="rounded-xl border border-emerald-200 p-3.5 bg-emerald-50/70">
                                <div className="text-[11px] font-bold uppercase text-emerald-700">
                                    Fee Submitted (Paid)
                                </div>
                                <div className="text-2xl font-extrabold text-emerald-700 tabular-nums mt-0.5">
                                    ${voucherSubmittedFee.toFixed(2)}
                                </div>
                            </div>
                            <div
                                className={`rounded-xl border p-3.5 ${
                                    voucherPendingFee > 0
                                        ? "border-rose-200 bg-rose-50/70"
                                        : "border-emerald-200 bg-emerald-50/50"
                                }`}
                            >
                                <div
                                    className={`text-[11px] font-bold uppercase ${
                                        voucherPendingFee > 0 ? "text-rose-700" : "text-emerald-700"
                                    }`}
                                >
                                    Pending Fee Balance
                                </div>
                                <div
                                    className={`text-2xl font-extrabold tabular-nums mt-0.5 ${
                                        voucherPendingFee > 0 ? "text-rose-700" : "text-emerald-700"
                                    }`}
                                >
                                    ${voucherPendingFee.toFixed(2)}
                                </div>
                            </div>
                        </div>

                        {voucherNotes && (
                            <div className="text-xs text-slate-600 bg-amber-50/70 border border-amber-200/80 rounded-xl px-4 py-2.5">
                                <strong className="text-amber-900">Note:</strong> {voucherNotes}
                            </div>
                        )}

                        {/* Official Verification Seal & Dual Signature Block */}
                        <div className="pt-4 border-t border-dashed border-slate-300 grid sm:grid-cols-2 gap-8 items-end">
                            <div>
                                <div className="h-11 border-b border-slate-400 mb-1.5" />
                                <div className="text-xs font-bold text-slate-700">
                                    Student / Parent Signature
                                </div>
                                <div className="text-[11px] text-slate-500">
                                    Student: {voucherStudentName} ({voucherStudentSerial})
                                </div>
                            </div>
                            <div className="sm:text-right">
                                <div className="h-11 border-b border-slate-400 mb-1.5 flex items-end sm:justify-end gap-3 pb-1">
                                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                                        <ShieldCheck size={12} /> Official Seal
                                    </span>
                                    <span className="font-serif italic text-lg font-semibold text-emerald-900">
                                        {voucherSignature || "Authorized Officer"}
                                    </span>
                                </div>
                                <div className="text-xs font-bold text-slate-800">
                                    Authorized Signature &amp; Academy Stamp
                                </div>
                                <div className="text-[11px] text-slate-500">
                                    Verified By: {voucherSignature || "Master Admin"} · Printed: {printedAtLabel}
                                </div>
                            </div>
                        </div>

                        {/* Institutional A4 Footer Note */}
                        <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                            <span>Accepted Gateways: JazzCash · EasyPaisa · Bank Transfer · Online Card</span>
                            <span>
                                {academy.name} · Computer-generated A4 Fee Bill ({voucherNumberLabel})
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Issued Vouchers Ledger Table (no-print) */}
            <div className="space-y-4 no-print pt-2">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <TableSearchBar
                        value={searchQuery}
                        onChange={setSearchQuery}
                        placeholder="Search vouchers by number, student, tutor, or month..."
                    />
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                        Showing <span className="font-semibold text-slate-800 dark:text-slate-200">{visibleVouchers.length}</span> of{" "}
                        <span className="font-semibold text-slate-800 dark:text-slate-200">{vouchers.length}</span> vouchers
                    </div>
                </div>

                <UnderlineTabs tabs={statusTabs} activeTab={statusTab} onChange={setStatusTab} />

                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-sm">
                            <thead className="bg-slate-100/80 dark:bg-slate-800/80 border-b border-border text-xs uppercase text-slate-600 dark:text-slate-300">
                                <tr>
                                    <th className="py-4 pl-6 pr-4">
                                        <SortableHeader
                                            label="Voucher"
                                            active={sortState.key === "voucherNumber"}
                                            direction={sortState.direction}
                                            onClick={() => setSortState((s) => toggleSortState(s, "voucherNumber"))}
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
                                    <th className="py-4 px-4">Tutor(s)</th>
                                    <th className="py-4 px-4">
                                        <SortableHeader
                                            label="Month"
                                            active={sortState.key === "billingMonth"}
                                            direction={sortState.direction}
                                            onClick={() => setSortState((s) => toggleSortState(s, "billingMonth"))}
                                        />
                                    </th>
                                    <th className="py-4 px-4 text-right">
                                        <SortableHeader
                                            label="Hours"
                                            align="right"
                                            active={sortState.key === "totalHours"}
                                            direction={sortState.direction}
                                            onClick={() => setSortState((s) => toggleSortState(s, "totalHours"))}
                                        />
                                    </th>
                                    <th className="py-4 px-4 text-right">
                                        <SortableHeader
                                            label="Total Fee"
                                            align="right"
                                            active={sortState.key === "totalFee"}
                                            direction={sortState.direction}
                                            onClick={() => setSortState((s) => toggleSortState(s, "totalFee"))}
                                        />
                                    </th>
                                    <th className="py-4 px-4 text-right">Submitted</th>
                                    <th className="py-4 px-4 text-right">
                                        <SortableHeader
                                            label="Pending"
                                            align="right"
                                            active={sortState.key === "pendingFee"}
                                            direction={sortState.direction}
                                            onClick={() => setSortState((s) => toggleSortState(s, "pendingFee"))}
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
                                {visibleVouchers.length === 0 ? (
                                    <tr>
                                        <td colSpan={10} className="py-10 text-center text-slate-500">
                                            No fee vouchers issued yet. Select a student above and click &ldquo;Save &amp; Issue Official Fee Voucher&rdquo;.
                                        </td>
                                    </tr>
                                ) : (
                                    visibleVouchers.map((v) => (
                                        <tr key={v.id} className="hover:bg-emerald-50/35 dark:hover:bg-slate-800/40 transition-colors">
                                            <td className="py-5 pl-6 pr-4 text-xs">
                                                <div className="font-mono font-bold text-slate-900 dark:text-white">
                                                    {v.voucherNumber}
                                                </div>
                                                <div className="text-slate-500">{v.issuedAt}</div>
                                            </td>
                                            <td className="py-5 px-4">
                                                <div className="font-bold text-slate-900 dark:text-white">{v.studentName}</div>
                                                <div className="text-xs text-slate-500">{v.studentSerial}</div>
                                            </td>
                                            <td className="py-5 px-4 text-xs max-w-[220px] truncate" title={v.tutorNames}>
                                                {v.tutorNames}
                                            </td>
                                            <td className="py-5 px-4 text-xs font-semibold whitespace-nowrap">
                                                {v.billingMonthLabel}
                                            </td>
                                            <td className="py-5 px-4 text-right font-bold tabular-nums text-xs">
                                                {v.totalHours}h
                                            </td>
                                            <td className="py-5 px-4 text-right font-bold tabular-nums">
                                                ${v.totalFee.toFixed(2)}
                                            </td>
                                            <td className="py-5 px-4 text-right font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                                                ${v.submittedFee.toFixed(2)}
                                            </td>
                                            <td
                                                className={`py-5 px-4 text-right font-bold tabular-nums ${
                                                    v.pendingFee > 0 ? "text-rose-600" : "text-slate-500"
                                                }`}
                                            >
                                                ${v.pendingFee.toFixed(2)}
                                            </td>
                                            <td className="py-5 px-4">
                                                <StatusChip status={v.status} />
                                            </td>
                                            <td className="py-5 pl-4 pr-6 text-right whitespace-nowrap">
                                                <div className="inline-flex items-center gap-1 justify-end">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleLoadSavedVoucherForPrint(v)}
                                                        title="View / Print Voucher"
                                                        aria-label={`View voucher ${v.voucherNumber}`}
                                                        className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                                                    >
                                                        <Printer size={16} />
                                                    </button>
                                                    {v.status !== "Paid" && (
                                                        <button
                                                            type="button"
                                                            disabled={busyId === v.id}
                                                            onClick={() => void handleMarkPaid(v)}
                                                            title="Mark Fee Voucher Paid"
                                                            aria-label={`Mark ${v.voucherNumber} paid`}
                                                            className="p-2 rounded-lg text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 transition-colors cursor-pointer disabled:opacity-50"
                                                        >
                                                            <CheckCircle2 size={16} />
                                                        </button>
                                                    )}
                                                    <button
                                                        type="button"
                                                        disabled={busyId === v.id}
                                                        onClick={() => void handleDeleteVoucher(v)}
                                                        title="Delete Voucher"
                                                        aria-label={`Delete ${v.voucherNumber}`}
                                                        className="p-2 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors cursor-pointer disabled:opacity-50"
                                                    >
                                                        <Trash2 size={16} />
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
            </div>
        </div>
    );
}
