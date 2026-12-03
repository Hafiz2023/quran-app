import { ForbiddenError, NotFoundError, ValidationError } from '@/lib/errors';
import { JsonRepository } from '@/lib/repositories/jsonRepository';
import { logAuditEvent } from './auditService';
import { listBookings, type BookingRecord } from './communicationService';
import { createNotification } from './notificationService';
import { replaceAllUpcomingClassesForTutor } from './replacementService';
import { generateNextSerial } from './serialHelper';
import { getTutorById, listTutors, updateTutor, type TutorRecord } from './tutorService';

export interface SalaryDeductionRecord {
    id: string;
    tutorId: string;
    tutorName: string;
    tutorEmail: string;
    amount: number;
    reason: string;
    bookingRef?: string;
    periodLabel: string;
    status: 'Applied' | 'Waived' | 'Disputed';
    createdBy: string;
    createdAt: string;
}

export interface SalaryPayoutRecord {
    id: string;
    payoutRef: string;
    tutorId: string;
    tutorName: string;
    tutorEmail: string;
    periodType: 'Weekly' | 'Monthly';
    periodLabel: string;
    completedClasses: number;
    teachingHours: number;
    grossAmount: number;
    deductionsAmount: number;
    netAmount: number;
    status: 'Pending' | 'Paid';
    paidAt?: string;
    createdAt: string;
}

export interface SalaryDisputeRecord {
    id: string;
    tutorId: string;
    tutorName: string;
    tutorEmail: string;
    disputeType: 'Attendance' | 'Salary Deduction' | 'Hours Calculation';
    referenceId?: string;
    reason: string;
    status: 'Pending' | 'Approved' | 'Rejected';
    adminNotes?: string;
    resolvedBy?: string;
    resolvedAt?: string;
    createdAt: string;
}

export interface TutorSalaryCalculation {
    tutorId: string;
    serialNumber: string;
    name: string;
    email: string;
    status: string;
    rateMode: 'hourly' | 'per_class';
    hourlyRate: number;
    perClassRate: number;
    verifiedCompletedClasses: number;
    dailyHours: number;
    weeklyHours: number;
    monthlyHours: number;
    totalVerifiedHours: number;
    weeklySalaryGross: number;
    monthlySalaryGross: number;
    totalDeductions: number;
    netMonthlySalary: number;
    warningCount: number;
}

const deductionRepo = new JsonRepository<SalaryDeductionRecord>('salary_deductions.json');
const payoutRepo = new JsonRepository<SalaryPayoutRecord>('salary_payouts.json');
const disputeRepo = new JsonRepository<SalaryDisputeRecord>('salary_disputes.json');

function getBookingTimestamp(b: BookingRecord): number {
    const parsed = Date.parse(b.attendanceMarkedAt || b.createdAt);
    return Number.isFinite(parsed) ? parsed : Date.now();
}

export function computeTutorSalaryMetrics(
    tutor: TutorRecord,
    allBookings: BookingRecord[],
    allDeductions: SalaryDeductionRecord[]
): TutorSalaryCalculation {
    const now = Date.now();
    const oneDayMs = 24 * 60 * 60 * 1000;
    const sevenDaysMs = 7 * oneDayMs;
    const thirtyDaysMs = 30 * oneDayMs;

    // Count verified COMPLETED classes only
    const completed = allBookings.filter(
        (b) =>
            b.status === 'Completed' &&
            (String(b.tutorId) === String(tutor.id) ||
                (b.tutorName ?? '').toLowerCase().trim() === tutor.name.toLowerCase().trim())
    );

    let dailyHours = 0;
    let weeklyHours = 0;
    let monthlyHours = 0;
    let totalVerifiedHours = 0;
    let weeklyClasses = 0;
    let monthlyClasses = 0;

    for (const cls of completed) {
        const hrs = Number(((cls.durationMinutes || 60) / 60).toFixed(2));
        const ageMs = now - getBookingTimestamp(cls);
        totalVerifiedHours += hrs;
        if (ageMs <= oneDayMs) dailyHours += hrs;
        if (ageMs <= sevenDaysMs) {
            weeklyHours += hrs;
            weeklyClasses += 1;
        }
        if (ageMs <= thirtyDaysMs) {
            monthlyHours += hrs;
            monthlyClasses += 1;
        }
    }

    const effectiveHours = Math.max(totalVerifiedHours, tutor.hoursWorked);
    const weeklySalaryGross =
        tutor.rateMode === 'per_class'
            ? Number((weeklyClasses * tutor.perClassRate).toFixed(2))
            : Number((weeklyHours * tutor.hourlyRate).toFixed(2));

    const monthlySalaryGross =
        tutor.rateMode === 'per_class'
            ? Number((monthlyClasses * tutor.perClassRate).toFixed(2))
            : Number(
                  ((completed.length > 0 ? monthlyHours : tutor.hoursWorked) * tutor.hourlyRate).toFixed(2)
              );

    const activeDeductions = allDeductions.filter(
        (d) => String(d.tutorId) === String(tutor.id) && d.status !== 'Waived'
    );
    const totalDeductions = Number(
        activeDeductions.reduce((sum, d) => sum + d.amount, 0).toFixed(2)
    );

    const netMonthlySalary = Number(Math.max(0, monthlySalaryGross - totalDeductions).toFixed(2));

    return {
        tutorId: String(tutor.id),
        serialNumber: tutor.serialNumber ?? `TU-${String(tutor.id).slice(-4)}`,
        name: tutor.name,
        email: tutor.email,
        status: tutor.status,
        rateMode: tutor.rateMode,
        hourlyRate: tutor.hourlyRate,
        perClassRate: tutor.perClassRate,
        verifiedCompletedClasses: completed.length,
        dailyHours: Number(dailyHours.toFixed(2)),
        weeklyHours: Number(weeklyHours.toFixed(2)),
        monthlyHours: Number((completed.length > 0 ? monthlyHours : effectiveHours).toFixed(2)),
        totalVerifiedHours: Number(effectiveHours.toFixed(2)),
        weeklySalaryGross,
        monthlySalaryGross,
        totalDeductions,
        netMonthlySalary,
        warningCount: tutor.warningCount,
    };
}

export async function getSalaryOverview(tutorEmail?: string) {
    const [tutors, bookings, deductions, payouts, disputes] = await Promise.all([
        listTutors(),
        listBookings(),
        deductionRepo.readAll(),
        payoutRepo.readAll(),
        disputeRepo.readAll(),
    ]);

    const filteredTutors = tutorEmail
        ? tutors.filter((t) => t.email.toLowerCase() === tutorEmail.toLowerCase().trim())
        : tutors;

    const tutorMetrics = filteredTutors.map((t) => computeTutorSalaryMetrics(t, bookings, deductions));
    const filterByTutor = <T extends { tutorEmail: string }>(arr: T[]) =>
        tutorEmail
            ? arr.filter((x) => x.tutorEmail.toLowerCase() === tutorEmail.toLowerCase().trim())
            : arr;

    return {
        calculations: tutorMetrics,
        deductions: filterByTutor(deductions),
        payouts: filterByTutor(payouts),
        disputes: filterByTutor(disputes),
    };
}

export async function applyTutorDeduction(input: {
    tutorId: string;
    amount: number;
    reason: string;
    bookingRef?: string;
    periodLabel?: string;
    actorEmail: string;
}): Promise<SalaryDeductionRecord> {
    const tutor = await getTutorById(input.tutorId);
    const all = await deductionRepo.readAll();
    const record: SalaryDeductionRecord = {
        id: `ded_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        tutorId: String(tutor.id),
        tutorName: tutor.name,
        tutorEmail: tutor.email,
        amount: Number(input.amount.toFixed(2)),
        reason: input.reason,
        ...(input.bookingRef ? { bookingRef: input.bookingRef } : {}),
        periodLabel: input.periodLabel ?? new Date().toISOString().slice(0, 7),
        status: 'Applied',
        createdBy: input.actorEmail,
        createdAt: new Date().toISOString(),
    };
    await deductionRepo.writeAll([record, ...all]);

    await createNotification({
        recipientEmail: tutor.email,
        recipientRole: 'tutor',
        title: 'Salary Deduction Applied',
        message: `A deduction of $${record.amount.toFixed(2)} was applied (${record.reason}). You may submit a dispute from your Salary tab if needed.`,
        category: 'salary',
        actionUrl: '/dashboard',
    });

    await logAuditEvent({
        actorEmail: input.actorEmail,
        actorRole: 'admin',
        action: 'tutor_deduction_applied',
        entityType: 'salary_deduction',
        entityId: record.id,
        details: { tutorName: tutor.name, amount: record.amount, reason: record.reason },
    });

    return record;
}

export async function generateTutorPayout(input: {
    tutorId: string;
    periodType: 'Weekly' | 'Monthly';
    periodLabel?: string;
    markPaid?: boolean;
    actorEmail: string;
}): Promise<SalaryPayoutRecord> {
    const tutor = await getTutorById(input.tutorId);
    const [bookings, deductions, payouts] = await Promise.all([
        listBookings(),
        deductionRepo.readAll(),
        payoutRepo.readAll(),
    ]);

    const calc = computeTutorSalaryMetrics(tutor, bookings, deductions);
    const gross = input.periodType === 'Weekly' ? calc.weeklySalaryGross : calc.monthlySalaryGross;
    const hours = input.periodType === 'Weekly' ? calc.weeklyHours : calc.monthlyHours;
    const net = Number(Math.max(0, gross - calc.totalDeductions).toFixed(2));
    const payoutRef = generateNextSerial(
        payouts.map((p) => ({ serialNumber: p.payoutRef })),
        'PAY'
    );
    const nowIso = new Date().toISOString();

    const record: SalaryPayoutRecord = {
        id: `sal_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        payoutRef,
        tutorId: String(tutor.id),
        tutorName: tutor.name,
        tutorEmail: tutor.email,
        periodType: input.periodType,
        periodLabel: input.periodLabel ?? nowIso.slice(0, 10),
        completedClasses: calc.verifiedCompletedClasses,
        teachingHours: hours,
        grossAmount: gross,
        deductionsAmount: calc.totalDeductions,
        netAmount: net,
        status: input.markPaid ? 'Paid' : 'Pending',
        ...(input.markPaid ? { paidAt: nowIso } : {}),
        createdAt: nowIso,
    };

    await payoutRepo.writeAll([record, ...payouts]);

    await createNotification({
        recipientEmail: tutor.email,
        recipientRole: 'tutor',
        title: input.markPaid ? 'Salary Payout Disbursed' : 'Salary Statement Generated',
        message: `${record.periodType} salary statement ${record.payoutRef}: Net $${record.netAmount.toFixed(2)} (${record.status}).`,
        category: 'salary',
        actionUrl: '/dashboard',
    });

    await logAuditEvent({
        actorEmail: input.actorEmail,
        actorRole: 'admin',
        action: 'tutor_payout_generated',
        entityType: 'salary_payout',
        entityId: record.payoutRef,
        details: { tutorName: tutor.name, netAmount: record.netAmount, status: record.status },
    });

    return record;
}

export async function markPayoutPaid(payoutId: string, actorEmail: string): Promise<SalaryPayoutRecord> {
    const payouts = await payoutRepo.readAll();
    const idx = payouts.findIndex((p) => p.id === payoutId);
    if (idx === -1) throw new NotFoundError('Salary payout not found.');

    const updated: SalaryPayoutRecord = {
        ...payouts[idx],
        status: 'Paid',
        paidAt: new Date().toISOString(),
    };
    payouts[idx] = updated;
    await payoutRepo.writeAll(payouts);

    await createNotification({
        recipientEmail: updated.tutorEmail,
        recipientRole: 'tutor',
        title: 'Salary Paid',
        message: `Your payout ${updated.payoutRef} of $${updated.netAmount.toFixed(2)} has been marked as Paid.`,
        category: 'salary',
        actionUrl: '/dashboard',
    });

    await logAuditEvent({
        actorEmail,
        actorRole: 'admin',
        action: 'tutor_payout_paid',
        entityType: 'salary_payout',
        entityId: updated.payoutRef,
        details: { netAmount: updated.netAmount },
    });

    return updated;
}

export async function submitSalaryDispute(input: {
    tutorEmail: string;
    disputeType: 'Attendance' | 'Salary Deduction' | 'Hours Calculation';
    referenceId?: string;
    reason: string;
}): Promise<SalaryDisputeRecord> {
    const tutors = await listTutors();
    const tutor = tutors.find((t) => t.email.toLowerCase() === input.tutorEmail.toLowerCase().trim());
    if (!tutor) {
        throw new NotFoundError('Tutor profile not found.');
    }

    const disputes = await disputeRepo.readAll();
    const record: SalaryDisputeRecord = {
        id: `dsp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        tutorId: String(tutor.id),
        tutorName: tutor.name,
        tutorEmail: tutor.email,
        disputeType: input.disputeType,
        ...(input.referenceId ? { referenceId: input.referenceId } : {}),
        reason: input.reason,
        status: 'Pending',
        createdAt: new Date().toISOString(),
    };
    await disputeRepo.writeAll([record, ...disputes]);

    if (input.referenceId) {
        const deductions = await deductionRepo.readAll();
        const nextDeds = deductions.map((d) =>
            d.id === input.referenceId && d.status === 'Applied'
                ? { ...d, status: 'Disputed' as const }
                : d
        );
        await deductionRepo.writeAll(nextDeds);
    }

    await createNotification({
        recipientEmail: 'all-admins',
        recipientRole: 'admin',
        title: 'New Tutor Salary/Attendance Dispute',
        message: `${tutor.name} submitted a ${input.disputeType} dispute: ${input.reason}`,
        category: 'salary',
        actionUrl: '/admin/salaries',
    });

    await logAuditEvent({
        actorEmail: tutor.email,
        actorRole: 'tutor',
        action: 'salary_dispute_submitted',
        entityType: 'salary_dispute',
        entityId: record.id,
        details: { disputeType: input.disputeType, referenceId: input.referenceId },
    });

    return record;
}

export async function resolveSalaryDispute(input: {
    disputeId: string;
    decision: 'Approved' | 'Rejected';
    adminNotes?: string;
    actorEmail: string;
}): Promise<SalaryDisputeRecord> {
    const disputes = await disputeRepo.readAll();
    const idx = disputes.findIndex((d) => d.id === input.disputeId);
    if (idx === -1) throw new NotFoundError('Dispute not found.');

    const current = disputes[idx];
    const updated: SalaryDisputeRecord = {
        ...current,
        status: input.decision,
        ...(input.adminNotes ? { adminNotes: input.adminNotes } : {}),
        resolvedBy: input.actorEmail,
        resolvedAt: new Date().toISOString(),
    };
    disputes[idx] = updated;
    await disputeRepo.writeAll(disputes);

    // If approved and linked to a deduction, waive the deduction
    if (current.referenceId) {
        const deductions = await deductionRepo.readAll();
        const nextDeds = deductions.map((d) => {
            if (d.id !== current.referenceId) return d;
            return {
                ...d,
                status: input.decision === 'Approved' ? ('Waived' as const) : ('Applied' as const),
            };
        });
        await deductionRepo.writeAll(nextDeds);
    }

    await createNotification({
        recipientEmail: current.tutorEmail,
        recipientRole: 'tutor',
        title: `Dispute ${input.decision}`,
        message: `Your ${current.disputeType} dispute was ${input.decision.toLowerCase()}.${input.adminNotes ? ` Note: ${input.adminNotes}` : ''}`,
        category: 'salary',
        actionUrl: '/dashboard',
    });

    await logAuditEvent({
        actorEmail: input.actorEmail,
        actorRole: 'admin',
        action: `salary_dispute_${input.decision.toLowerCase()}`,
        entityType: 'salary_dispute',
        entityId: current.id,
        details: { tutorName: current.tutorName, adminNotes: input.adminNotes },
    });

    return updated;
}

export async function applyTutorDisciplineAction(input: {
    tutorId: string;
    action: 'warn' | 'suspend' | 'block' | 'reactivate';
    note?: string;
    actorEmail: string;
}): Promise<{ tutor: TutorRecord; replacementsTriggered: number }> {
    const tutor = await getTutorById(input.tutorId);
    if (!tutor) throw new NotFoundError('Tutor not found.');

    let updated: TutorRecord;
    let replacementsTriggered = 0;

    if (input.action === 'warn') {
        updated = await updateTutor(String(tutor.id), {
            warningCount: tutor.warningCount + 1,
            disciplineNote: input.note ?? 'Formal attendance/quality warning issued by Admin.',
        });
    } else if (input.action === 'suspend') {
        updated = await updateTutor(String(tutor.id), {
            status: 'Suspended',
            isAvailable: false,
            disciplineNote: input.note ?? 'Suspended by Admin.',
        });
        const reps = await replaceAllUpcomingClassesForTutor(
            String(tutor.id),
            `Tutor suspended: ${input.note ?? 'Administrative suspension'}`,
            input.actorEmail
        );
        replacementsTriggered = reps.length;
    } else if (input.action === 'block') {
        updated = await updateTutor(String(tutor.id), {
            status: 'Blocked',
            isAvailable: false,
            disciplineNote: input.note ?? 'Account blocked by Admin.',
        });
        const reps = await replaceAllUpcomingClassesForTutor(
            String(tutor.id),
            `Tutor blocked: ${input.note ?? 'Administrative block'}`,
            input.actorEmail
        );
        replacementsTriggered = reps.length;
    } else if (input.action === 'reactivate') {
        updated = await updateTutor(String(tutor.id), {
            status: 'Active',
            isAvailable: true,
            verificationStatus: 'Verified',
            disciplineNote: input.note ?? 'Reactivated by Admin.',
        });
    } else {
        throw new ValidationError('Invalid discipline action.');
    }

    await createNotification({
        recipientEmail: tutor.email,
        recipientRole: 'tutor',
        title: `Tutor Account ${input.action === 'reactivate' ? 'Reactivated' : input.action === 'warn' ? 'Warning Issued' : updated.status}`,
        message: `${input.note ?? `Admin updated your tutor status (${updated.status}).`}`,
        category: 'system',
        actionUrl: '/dashboard',
    });

    await logAuditEvent({
        actorEmail: input.actorEmail,
        actorRole: 'admin',
        action: `tutor_discipline_${input.action}`,
        entityType: 'tutor',
        entityId: String(tutor.id),
        details: { tutorName: tutor.name, note: input.note, replacementsTriggered },
    });

    return { tutor: updated, replacementsTriggered };
}

export function assertTutorAllowedToTeach(tutor: TutorRecord): void {
    if (tutor.status === 'Suspended' || tutor.status === 'Blocked') {
        throw new ForbiddenError(`Tutor account is currently ${tutor.status}.`);
    }
}
