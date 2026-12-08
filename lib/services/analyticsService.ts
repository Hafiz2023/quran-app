import { ACADEMY_COURSES, normalizeCourseName } from '@/lib/constants/academy';
import { listBooks } from './bookService';
import { listBookings } from './communicationService';
import { listPayments } from './paymentService';
import { listReplacementHistory } from './replacementService';
import { getSalaryOverview } from './salaryService';
import { listStudents } from './studentService';
import { listAllSubscriptions, listPlans } from './subscriptionService';
import { listTutors } from './tutorService';

export type AnalyticsRange = '7d' | '30d' | '90d' | '1y' | 'all';

export interface ChartDatum {
    label: string;
    value: number;
    secondary?: number;
    color?: string;
}

export interface AdminMasterAnalytics {
    range: AnalyticsRange;
    kpis: {
        totalStudents: number;
        activeStudents: number;
        totalTutors: number;
        activeTutors: number;
        availableTutors: number;
        activeSubscriptions: number;
        weeklyBookings: number;
        monthlyBookings: number;
        yearlyBookings: number;
        todaysClasses: number;
        completedClasses: number;
        cancelledClasses: number;
        missedClasses: number;
        totalRevenue: number;
        pendingPayments: number;
        pendingPaymentsCount: number;
        tutorSalaryExpenses: number;
        tutorAttendanceRate: number;
        replacementsCount: number;
        totalBooks: number;
    };
    charts: {
        weeklyStudentClasses: ChartDatum[];
        monthlyStudentRegistrations: ChartDatum[];
        tutorPerformance: ChartDatum[];
        studentAttendance: ChartDatum[];
        tutorAttendance: ChartDatum[];
        monthlyRevenue: ChartDatum[];
        tutorSalaryExpenses: ChartDatum[];
        activeSubscriptionPlans: ChartDatum[];
        coursePopularity: ChartDatum[];
        pdfBookViewsAndDownloads: ChartDatum[];
    };
}

function getCutoffTimestamp(range: AnalyticsRange): number {
    const now = Date.now();
    const day = 24 * 60 * 60 * 1000;
    if (range === '7d') return now - 7 * day;
    if (range === '30d') return now - 30 * day;
    if (range === '90d') return now - 90 * day;
    if (range === '1y') return now - 365 * day;
    return 0;
}

function parseTimestamp(isoOrDate?: string): number {
    if (!isoOrDate) return Date.now();
    const t = Date.parse(isoOrDate);
    return Number.isFinite(t) ? t : Date.now();
}

export async function getAdminMasterAnalytics(
    range: AnalyticsRange = 'all'
): Promise<AdminMasterAnalytics> {
    const [students, tutors, bookings, payments, subscriptions, plans, books, replacements] =
        await Promise.all([
            listStudents(),
            listTutors(),
            listBookings(),
            listPayments(),
            listAllSubscriptions(),
            listPlans(true),
            listBooks({ includeInactive: true }),
            listReplacementHistory(),
        ]);
    const salaryOverview = await getSalaryOverview();

    const cutoff = getCutoffTimestamp(range);
    const now = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;

    const filteredBookings = bookings.filter((b) => parseTimestamp(b.createdAt) >= cutoff);
    const filteredPayments = payments.filter((p) => parseTimestamp(p.createdAt) >= cutoff);
    const filteredStudents = students.filter((s) => parseTimestamp(s.createdAt) >= cutoff);

    const todayStr = new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
    const todayIsoPrefix = new Date().toISOString().slice(0, 10);

    const weeklyBookings = bookings.filter((b) => now - parseTimestamp(b.createdAt) <= 7 * dayMs).length;
    const monthlyBookings = bookings.filter((b) => now - parseTimestamp(b.createdAt) <= 30 * dayMs).length;
    const yearlyBookings = bookings.filter((b) => now - parseTimestamp(b.createdAt) <= 365 * dayMs).length;
    const todaysClasses = bookings.filter(
        (b) => b.date === todayStr || b.date.startsWith(todayIsoPrefix)
    ).length;

    const completedClasses = filteredBookings.filter((b) => b.status === 'Completed').length;
    const cancelledClasses = filteredBookings.filter((b) => b.status === 'Cancelled').length;
    const missedClasses = filteredBookings.filter(
        (b) => b.status === 'Student Absent' || b.status === 'Tutor Absent'
    ).length;

    const confirmedPaymentsTotal = filteredPayments
        .filter((p) => p.status === 'Confirmed')
        .reduce((sum, p) => sum + p.amount, 0);
    const paidStudentFeesTotal = students
        .filter((s) => s.feeStatus === 'Paid')
        .reduce((sum, s) => sum + s.feeAmount, 0);

    const totalRevenue =
        confirmedPaymentsTotal > 0 ? confirmedPaymentsTotal : paidStudentFeesTotal;

    const pendingPaymentRows = filteredPayments.filter((p) => p.status === 'Pending');
    const pendingPayments = pendingPaymentRows.reduce((sum, p) => sum + p.amount, 0);

    const tutorSalaryExpenses = Number(
        salaryOverview.calculations
            .reduce((sum, c) => sum + c.netMonthlySalary, 0)
            .toFixed(2)
    );

    const tutorAbsentCount = filteredBookings.filter((b) => b.status === 'Tutor Absent').length;
    const tutorTotalHandled = completedClasses + tutorAbsentCount;
    const tutorAttendanceRate =
        tutorTotalHandled > 0
            ? Math.round((completedClasses / tutorTotalHandled) * 100)
            : 100;

    // 1. Weekly student classes (last 6 weeks or days bucketed)
    const weekBuckets: ChartDatum[] = [];
    for (let w = 5; w >= 0; w -= 1) {
        const start = now - (w + 1) * 7 * dayMs;
        const end = now - w * 7 * dayMs;
        const count = bookings.filter((b) => {
            const t = parseTimestamp(b.createdAt);
            return t >= start && t < end;
        }).length;
        const completedInBucket = bookings.filter((b) => {
            const t = parseTimestamp(b.createdAt);
            return t >= start && t < end && b.status === 'Completed';
        }).length;
        weekBuckets.push({
            label: w === 0 ? 'This Wk' : `-${w}w`,
            value: count,
            secondary: completedInBucket,
        });
    }

    // 2. Monthly student registrations (last 6 months)
    const monthBuckets: ChartDatum[] = [];
    for (let m = 5; m >= 0; m -= 1) {
        const ref = new Date();
        ref.setUTCMonth(ref.getUTCMonth() - m);
        const ym = ref.toISOString().slice(0, 7);
        const label = ref.toLocaleDateString('en-US', { month: 'short' });
        const count = filteredStudents.filter((s) => (s.createdAt ?? '').startsWith(ym)).length;
        monthBuckets.push({ label, value: count });
    }

    // 3. Tutor performance (rating * 20 or completed classes)
    const tutorPerformance: ChartDatum[] = tutors.slice(0, 8).map((t) => {
        const done = filteredBookings.filter(
            (b) => String(b.tutorId) === String(t.id) && b.status === 'Completed'
        ).length;
        return {
            label: t.name.split(' ').slice(0, 2).join(' '),
            value: Number((t.rating * 20).toFixed(0)),
            secondary: done,
        };
    });

    // 4. Student attendance breakdown
    const studentAttendance: ChartDatum[] = [
        { label: 'Completed', value: completedClasses, color: '#059669' },
        {
            label: 'Confirmed',
            value: filteredBookings.filter((b) => b.status === 'Confirmed').length,
            color: '#2563eb',
        },
        {
            label: 'Student Absent',
            value: filteredBookings.filter((b) => b.status === 'Student Absent').length,
            color: '#d97706',
        },
        { label: 'Cancelled', value: cancelledClasses, color: '#dc2626' },
    ];

    // 5. Tutor attendance breakdown
    const tutorAttendance: ChartDatum[] = [
        { label: 'Present / Completed', value: completedClasses, color: '#059669' },
        { label: 'Scheduled', value: filteredBookings.filter((b) => b.status === 'Confirmed').length, color: '#2563eb' },
        { label: 'Tutor Absent', value: tutorAbsentCount, color: '#dc2626' },
        { label: 'Replaced', value: replacements.length, color: '#d97706' },
    ];

    // 6. Monthly revenue (last 6 months)
    const monthlyRevenue: ChartDatum[] = [];
    for (let m = 5; m >= 0; m -= 1) {
        const ref = new Date();
        ref.setUTCMonth(ref.getUTCMonth() - m);
        const ym = ref.toISOString().slice(0, 7);
        const label = ref.toLocaleDateString('en-US', { month: 'short' });
        const sum = filteredPayments
            .filter((p) => p.status === 'Confirmed' && p.createdAt.startsWith(ym))
            .reduce((acc, p) => acc + p.amount, 0);
        monthlyRevenue.push({ label, value: sum });
    }

    // 7. Tutor salary expenses
    const tutorSalaryExpensesChart: ChartDatum[] = salaryOverview.calculations
        .slice(0, 8)
        .map((c) => ({
            label: c.name.split(' ').slice(0, 2).join(' '),
            value: c.netMonthlySalary,
            secondary: c.totalDeductions,
        }));

    // 8. Active subscription plans
    const activeSubs = subscriptions.filter((s) => s.status === 'Active');
    const activeSubscriptionPlans: ChartDatum[] = plans.map((p) => ({
        label: p.name,
        value: activeSubs.filter((s) => s.planId === p.id || s.planName.includes(p.name)).length,
    }));

    // 9. Course popularity
    const courseCounts = new Map<string, number>();
    for (const c of ACADEMY_COURSES) courseCounts.set(c, 0);
    for (const s of students) {
        const norm = normalizeCourseName(s.course);
        courseCounts.set(norm, (courseCounts.get(norm) ?? 0) + 1);
    }
    for (const b of filteredBookings) {
        const norm = normalizeCourseName(b.course);
        courseCounts.set(norm, (courseCounts.get(norm) ?? 0) + 1);
    }
    const coursePopularity: ChartDatum[] = Array.from(courseCounts.entries()).map(
        ([label, value]) => ({ label, value })
    );

    // 10. PDF book views and downloads
    const pdfBookViewsAndDownloads: ChartDatum[] = books.slice(0, 8).map((bk) => ({
        label: bk.title.length > 20 ? `${bk.title.slice(0, 20)}...` : bk.title,
        value: bk.viewsCount,
        secondary: bk.downloadsCount,
    }));

    return {
        range,
        kpis: {
            totalStudents: students.length,
            activeStudents: students.filter((s) => s.status === 'Active').length,
            totalTutors: tutors.length,
            activeTutors: tutors.filter((t) => t.status === 'Active').length,
            availableTutors: tutors.filter((t) => t.status === 'Active' && t.isAvailable).length,
            activeSubscriptions: activeSubs.length,
            weeklyBookings,
            monthlyBookings,
            yearlyBookings,
            todaysClasses,
            completedClasses,
            cancelledClasses,
            missedClasses,
            totalRevenue,
            pendingPayments,
            pendingPaymentsCount: pendingPaymentRows.length,
            tutorSalaryExpenses,
            tutorAttendanceRate,
            replacementsCount: replacements.length,
            totalBooks: books.length,
        },
        charts: {
            weeklyStudentClasses: weekBuckets,
            monthlyStudentRegistrations: monthBuckets,
            tutorPerformance,
            studentAttendance,
            tutorAttendance,
            monthlyRevenue,
            tutorSalaryExpenses: tutorSalaryExpensesChart,
            activeSubscriptionPlans,
            coursePopularity,
            pdfBookViewsAndDownloads,
        },
    };
}
