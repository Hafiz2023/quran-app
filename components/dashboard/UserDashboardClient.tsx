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
        callPlatform?: "Zoom" | "Google Meet" | "Microsoft Teams" | "Qutor Classroom" | "Phone / WhatsApp";
        callLink?: string;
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
            const res = await fetchWithTimeout("/api/dashboard", { timeoutMs: 30000 });
            if (res.status === 401) {
                window.location.assign("/login?reason=session");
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
            <div className="min-h-screen bg-background flex items-center justify-center text-slate-600 dark:text-slate-300 font-sans p-4">
                Loading your Qutor Academy portal...
            </div>
        );
    }

    if (!data) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center p-6 font-sans">
                <div className="bg-card rounded-2xl border border-border p-8 max-w-md w-full text-center space-y-4 shadow-sm">
                    <p role="alert" className="text-rose-600 dark:text-rose-400 font-semibold">{errorMessage ?? "Unable to load dashboard."}</p>
                    <button
                        type="button"
                        onClick={() => {
                            setLoading(true);
                            void loadDashboard();
                        }}
                        className="inline-block bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 rounded-xl font-semibold transition-colors"
                    >
                        Try again
                    </button>
                    <Link href="/login" className="inline-block border border-slate-300 px-6 py-2.5 rounded-xl font-semibold transition-colors hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800">
                        Return to Login
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background text-foreground font-sans">
            <header className="sticky top-0 z-20 bg-white/95 dark:bg-[#0c1713]/95 backdrop-blur-md border-b border-border no-print">
                <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-3">
                    <Link href="/" className="flex items-center gap-2 min-w-0 group">
                        <div className="bg-emerald-600 group-hover:bg-emerald-700 p-2 rounded-xl text-white shadow-sm shadow-emerald-600/20 transition-colors shrink-0">
                            <BookOpen size={20} className="sm:w-[22px] sm:h-[22px]" />
                        </div>
                        <span className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white truncate">Qutor</span>
                        <span className="rounded-full bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-800 px-2.5 py-0.5 text-[11px] sm:text-xs font-semibold text-emerald-700 dark:text-emerald-300 capitalize whitespace-nowrap">
                            {data.role} Portal
                        </span>
                    </Link>

                    <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                        <ThemeToggle />
                        <Link
                            href="/library"
                            className="hidden md:inline-flex items-center rounded-full border border-border bg-card px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-emerald-500 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors"
                        >
                            PDF Library
                        </Link>
                        <div className="text-right hidden sm:block pl-2 border-l border-border">
                            <div className="text-sm font-bold text-slate-900 dark:text-white">{data.user.name}</div>
                            <div className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">{data.user.email}</div>
                        </div>
                        <button
                            type="button"
                            onClick={() => void handleLogout()}
                            className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 dark:border-rose-900 bg-rose-50/80 dark:bg-rose-950/40 px-3 sm:px-3.5 py-2 min-h-[40px] text-xs font-semibold text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/50 transition-all active:scale-[0.98] cursor-pointer"
                            aria-label="Logout"
                        >
                            <LogOut size={14} />
                            <span className="hidden xs:inline sm:inline">Logout</span>
                        </button>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-3.5 sm:px-6 lg:px-8 py-5 sm:py-7 space-y-6">
                <div className="bg-card rounded-2xl sm:rounded-3xl border border-emerald-200/70 dark:border-emerald-900/60 p-5 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 relative overflow-hidden islamic-pattern-bg">
                    <div className="relative z-10 space-y-1 min-w-0">
                        <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-800 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                            <Sparkles size={13} className="text-amber-500" />
                            {data.role === "student" ? "Student Learning Portal" : "Tutor Teaching Portal"}
                        </div>
                        <h1 className="text-xl sm:text-3xl font-bold text-slate-900 dark:text-white break-words">
                            Assalamu Alaikum, {data.user.name}
                        </h1>
                        <p className="text-slate-600 dark:text-slate-400 text-xs sm:text-sm leading-relaxed">
                            {data.role === "student"
                                ? "Manage your tutors, class schedule, subscription credits, receipts, and Islamic PDF Book Store."
                                : "Manage your assigned students, attendance completion, automatic salary, leave replacements, and availability."}
                        </p>
                    </div>
                    <div className="hidden sm:flex w-12 h-12 rounded-2xl bg-emerald-600 text-white items-center justify-center font-bold text-lg shadow-sm shrink-0">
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
                <div className="min-h-screen bg-background flex items-center justify-center text-slate-600 dark:text-slate-300">
                    Loading your portal...
                </div>
            }
        >
            <UserDashboardContent />
        </Suspense>
    );
}
