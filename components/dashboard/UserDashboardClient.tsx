"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { BookOpen, CheckCircle2, LogOut, Sparkles } from "lucide-react";
import type { PaymentGateway } from "@/lib/constants/academy";
import { fetchWithTimeout } from "@/lib/http/fetchWithTimeout";
import type { NotificationRecord } from "@/lib/services/notificationService";
import type { PaymentRecord } from "@/lib/services/paymentService";
import type { ReplacementHistoryRecord, TutorLeaveRecord } from "@/lib/services/replacementService";
import type {
    SalaryDeductionRecord,
    SalaryDisputeRecord,
    SalaryPayoutRecord,
    TutorSalaryCalculation,
} from "@/lib/services/salaryService";
import type { GatewayConfig } from "@/lib/services/settingsService";
import type { StudentRecord } from "@/lib/services/studentService";
import type { StudentSubscriptionRecord, SubscriptionPlanRecord } from "@/lib/services/subscriptionService";
import type { PublicTutorView, TutorRecord } from "@/lib/services/tutorService";
import { ThemeToggle } from "@/components/ThemeToggle";
import { StudentPortal } from "@/components/student/StudentPortal";
import { TutorPortal } from "@/components/tutor/TutorPortal";

export interface DashboardPayload {
    role: "student" | "tutor";
    user: { name: string; email: string; role: "student" | "tutor" };
    studentProfile?: StudentRecord | null;
    schedule?: {
        assignedTutorId: string | null;
        assignedTutorName: string | null;
        preferredTimeSlot: string | null;
        course: string;
        durationMinutes: number;
        status: string;
    };
    attendanceStats?: {
        completedCount: number;
        upcomingCount: number;
        missedCount: number;
        needsRescheduleCount: number;
        attendanceRate: number;
    };
    activeSubscription?: StudentSubscriptionRecord | null;
    subscriptions?: StudentSubscriptionRecord[];
    plans?: SubscriptionPlanRecord[];
    payments?: PaymentRecord[];
    gateways?: Record<PaymentGateway, GatewayConfig>;
    policy?: { cancellationWindowHours: number; rescheduleWindowHours: number };
    tutorProfile?: TutorRecord | null;
    assignedStudents?: Array<{
        id: number;
        serialNumber: string;
        name: string;
        email: string;
        course: string;
        learningLevel?: string;
        progress: string;
        progressPercent?: number;
        preferredTimeSlot?: string;
    }>;
    salary?: {
        metrics: TutorSalaryCalculation | null;
        deductions: SalaryDeductionRecord[];
        payouts: SalaryPayoutRecord[];
        disputes: SalaryDisputeRecord[];
    };
    leaves?: TutorLeaveRecord[];
    replacements?: ReplacementHistoryRecord[];
    bookings: Array<{
        id: number;
        bookingRef: string;
        studentName: string;
        course: string;
        date: string;
        time: string;
        durationMinutes: number;
        tutorName?: string;
        lessonNotes?: string;
        status: string;
        createdAt: string;
    }>;
    availableTutors?: PublicTutorView[];
    notifications?: NotificationRecord[];
}

function UserDashboardContent() {
    const searchParams = useSearchParams();
    const welcomeLeadRef = searchParams.get("lead");
    const isWelcome = searchParams.get("welcome") === "1";
    const initialTab = searchParams.get("tab");

    const [data, setData] = useState<DashboardPayload | null>(null);
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const [studentTab, setStudentTab] = useState<
        "overview" | "book" | "classes" | "payments" | "library" | "profile"
    >(() => {
        if (
            initialTab === "book" ||
            initialTab === "classes" ||
            initialTab === "payments" ||
            initialTab === "library" ||
            initialTab === "profile"
        ) {
            return initialTab;
        }
        return "overview";
    });

    const [tutorTab, setTutorTab] = useState<
        "overview" | "classes" | "salary" | "leaves" | "profile"
    >("overview");

    const loadDashboard = useCallback(async () => {
        try {
            const res = await fetchWithTimeout("/api/dashboard");
            if (res.status === 401) {
                window.location.assign("/login");
                return;
            }
            const json = await res.json();
            if (!res.ok) {
                setErrorMessage(json?.error ?? "Unable to load your dashboard.");
                return;
            }
            if (json.role === "admin") {
                window.location.assign("/admin");
                return;
            }
            setData(json);
        } catch {
            setErrorMessage("Request timed out while loading your dashboard.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadDashboard();
    }, [loadDashboard]);

    const handleLogout = async () => {
        await fetchWithTimeout("/api/auth/logout", { method: "POST" }).catch(() => null);
        window.location.assign("/login");
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#fdfbf7] dark:bg-slate-950 flex items-center justify-center text-slate-600 dark:text-slate-300 font-sans">
                Loading your Qutor Academy portal...
            </div>
        );
    }

    if (!data) {
        return (
            <div className="min-h-screen bg-[#fdfbf7] dark:bg-slate-950 flex items-center justify-center p-6 font-sans">
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 max-w-md w-full text-center space-y-4">
                    <p className="text-rose-600 font-semibold">{errorMessage ?? "Unable to load dashboard."}</p>
                    <Link href="/login" className="inline-block bg-emerald-600 text-white px-6 py-2.5 rounded-xl font-semibold">
                        Return to Login
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#fdfbf7] dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans">
            <header className="sticky top-0 z-20 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 no-print">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-3">
                    <Link href="/" className="flex items-center gap-2.5">
                        <div className="bg-emerald-600 p-2 rounded-xl text-white shadow-sm shadow-emerald-600/20">
                            <BookOpen size={22} />
                        </div>
                        <span className="text-xl font-bold text-slate-900 dark:text-white">Qutor</span>
                        <span className="ml-1 rounded-full bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-800 px-3 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 capitalize">
                            {data.role} Portal
                        </span>
                    </Link>

                    <div className="flex items-center gap-2.5 sm:gap-3">
                        <ThemeToggle />
                        <Link
                            href="/library"
                            className="hidden md:inline-flex items-center rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-emerald-400 transition-colors"
                        >
                            PDF Library
                        </Link>
                        <div className="text-right hidden sm:block pl-2 border-l border-slate-200 dark:border-slate-800">
                            <div className="text-sm font-bold text-slate-900 dark:text-white">{data.user.name}</div>
                            <div className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">{data.user.email}</div>
                        </div>
                        <button
                            type="button"
                            onClick={() => void handleLogout()}
                            className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 dark:border-rose-900 bg-rose-50/70 dark:bg-rose-950/40 px-3.5 py-2 text-xs font-semibold text-rose-700 dark:text-rose-300 hover:bg-rose-100 transition-colors cursor-pointer"
                        >
                            <LogOut size={14} /> Logout
                        </button>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-6">
                <div className="bg-white dark:bg-slate-900 rounded-3xl border border-emerald-200/70 dark:border-slate-800 p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 relative overflow-hidden islamic-pattern-bg">
                    <div className="relative z-10 space-y-1">
                        <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-800 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                            <Sparkles size={13} className="text-amber-500" />
                            {data.role === "student" ? "Student Learning Portal" : "Tutor Teaching Portal"}
                        </div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                            Assalamu Alaikum, {data.user.name}
                        </h1>
                        <p className="text-slate-600 dark:text-slate-400 text-sm">
                            {data.role === "student"
                                ? "Manage your tutors, class schedule, subscription credits, receipts, and Islamic PDF Book Store."
                                : "Manage your assigned students, attendance completion, automatic salary, leave replacements, and availability."}
                        </p>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-bold text-lg shadow-sm shrink-0">
                        {data.user.name.charAt(0).toUpperCase()}
                    </div>
                </div>

                {isWelcome && (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 dark:bg-emerald-950/50 px-4 py-3 text-sm text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
                        <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                        <span>
                            Account created and saved!{" "}
                            {welcomeLeadRef ? <>Lead reference: <strong className="font-mono">{welcomeLeadRef}</strong>.</> : null}
                        </span>
                    </div>
                )}

                {data.role === "student" ? (
                    <StudentPortal
                        data={data}
                        activeTab={studentTab}
                        setActiveTab={setStudentTab}
                        onRefresh={loadDashboard}
                    />
                ) : (
                    <TutorPortal
                        data={data}
                        activeTab={tutorTab}
                        setActiveTab={setTutorTab}
                        onRefresh={loadDashboard}
                    />
                )}
            </main>
        </div>
    );
}

export function UserDashboardClient() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-[#fdfbf7] dark:bg-slate-950 flex items-center justify-center text-slate-600">
                    Loading your portal...
                </div>
            }
        >
            <UserDashboardContent />
        </Suspense>
    );
}
