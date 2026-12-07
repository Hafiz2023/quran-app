import { NotFoundError, ValidationError } from '@/lib/errors';
import { JsonRepository } from '@/lib/repositories/jsonRepository';
import { formatAbbreviatedDate, getCurrentAbbreviatedDate } from '@/lib/utils/formatDate';
import type {
    CreateFeeVoucherInput,
    FeeVoucherStatus,
    UpdateFeeVoucherInput,
} from '@/lib/validators/feeVoucherValidator';
import { logAuditEvent } from './auditService';
import { listBookings, type BookingRecord } from './communicationService';
import { listPayments, type PaymentRecord } from './paymentService';
import { generateNextSerial } from './serialHelper';
import { getStudentById, listStudents, type StudentRecord } from './studentService';
import { getActiveSubscriptionForStudent } from './subscriptionService';
import { listTutors, type TutorRecord } from './tutorService';

export interface TutorMonthlyHoursItem {
    tutorId: string;
    tutorName: string;
    tutorSerial?: string;
    completedClasses: number;
    scheduledClasses: number;
    totalClasses: number;
    completedMinutes: number;
    scheduledMinutes: number;
    totalMinutes: number;
    totalHours: number;
    hourlyRate: number;
    estimatedClassFee: number;
    courses: string[];
}

export interface FeeVoucherPreview {
    studentId: string;
    studentSerial: string;
    studentName: string;
    studentEmail: string;
    course: string;
    billingMonth: string;
    billingMonthLabel: string;
    assignedTutorName: string;
    tutorNames: string;
    tutorBreakdown: TutorMonthlyHoursItem[];
    totalClasses: number;
    completedHours: number;
    scheduledHours: number;
    totalHours: number;
    planName: string;
    monthlyPlanFee: number;
    hourlyCalculatedFee: number;
    recommendedTotalFee: number;
    submittedFee: number;
    pendingFee: number;
    status: FeeVoucherStatus;
    confirmedPaymentsCount: number;
}

export interface FeeVoucherRecord {
    id: string;
    voucherNumber: string;
    studentId: string;
    studentSerial: string;
    studentName: string;
    studentEmail: string;
    course: string;
    billingMonth: string;
    billingMonthLabel: string;
    tutorNames: string;
    tutorBreakdown: TutorMonthlyHoursItem[];
    totalClasses: number;
    completedHours: number;
    scheduledHours: number;
    totalHours: number;
    planName: string;
    totalFee: number;
    submittedFee: number;
    pendingFee: number;
    status: FeeVoucherStatus;
    signatureName: string;
    authorizedBy: string;
    dueDate: string;
    notes?: string;
    issuedAt: string;
    createdAt: string;
    updatedAt?: string;
}

const voucherRepo = new JsonRepository<FeeVoucherRecord>('fee_vouchers.json');

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;
const MONTH_INDEX_BY_NAME: Record<string, string> = {
    jan: '01',
    feb: '02',
    mar: '03',
    apr: '04',
    may: '05',
    jun: '06',
    jul: '07',
    aug: '08',
    sep: '09',
    oct: '10',
    nov: '11',
    dec: '12',
};

function round2(value: number): number {
    return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function formatBillingMonthLabel(billingMonth: string): string {
    const match = /^(\d{4})-(\d{2})$/.exec(billingMonth.trim());
    if (!match) return billingMonth;
    const monthIndex = Number(match[2]) - 1;
    const monthName = SHORT_MONTHS[monthIndex] ?? match[2];
    return `${monthName} ${match[1]}`;
}

/**
 * Extracts `YYYY-MM` from `YYYY-MM-DD`, ISO timestamps, or `DD MMM YYYY` strings
 * without timezone off-by-one shifts.
 */
export function extractYearMonth(value?: string | null): string | null {
    if (!value || typeof value !== 'string') return null;
    const trimmed = value.trim();
    if (!trimmed) return null;

    const isoMatch = /^(\d{4})-(\d{2})(?:-\d{2}|T|$)/.exec(trimmed);
    if (isoMatch) {
        return `${isoMatch[1]}-${isoMatch[2]}`;
    }

    const abbrMatch = /^(\d{1,2})\s+([A-Za-z]{3,9})\s+(\d{4})$/.exec(trimmed);
    if (abbrMatch) {
        const monthKey = abbrMatch[2].slice(0, 3).toLowerCase();
        const mm = MONTH_INDEX_BY_NAME[monthKey];
        if (mm) return `${abbrMatch[3]}-${mm}`;
    }

    const parsed = new Date(trimmed);
    if (!Number.isNaN(parsed.getTime())) {
        return parsed.toISOString().slice(0, 7);
    }

    return null;
}

function defaultDueDateForMonth(billingMonth: string): string {
    const match = /^(\d{4})-(\d{2})$/.exec(billingMonth);
    if (!match) return getCurrentAbbreviatedDate();
    return formatAbbreviatedDate(`${match[1]}-${match[2]}-15T00:00:00.000Z`);
}

function computeVoucherStatus(totalFee: number, submittedFee: number): FeeVoucherStatus {
    if (totalFee <= 0 || submittedFee >= totalFee) return 'Paid';
    if (submittedFee > 0) return 'Partial';
    return 'Pending';
}

function isIncludedBookingStatus(status: string): 'completed' | 'scheduled' | null {
    const normalized = status.trim();
    if (normalized === 'Completed') return 'completed';
    if (normalized === 'Confirmed' || normalized === 'Rescheduled' || normalized === 'Student Absent') {
        return 'scheduled';
    }
    return null;
}

function matchBookingToStudent(booking: BookingRecord, student: StudentRecord): boolean {
    const studentEmail = student.email.toLowerCase().trim();
    if (booking.email.toLowerCase().trim() === studentEmail) return true;
    return booking.studentName.toLowerCase().trim() === student.name.toLowerCase().trim();
}

function findTutorRecord(
    tutors: TutorRecord[],
    tutorId?: string,
    tutorName?: string
): TutorRecord | undefined {
    if (tutorId) {
        const byId = tutors.find((t) => String(t.id) === String(tutorId));
        if (byId) return byId;
    }
    if (tutorName) {
        const normalized = tutorName.toLowerCase().trim();
        return tutors.find((t) => t.name.toLowerCase().trim() === normalized);
    }
    return undefined;
}

export async function listFeeVouchers(): Promise<FeeVoucherRecord[]> {
    return voucherRepo.readAll();
}

export async function getFeeVoucherById(id: string): Promise<FeeVoucherRecord> {
    const found = await voucherRepo.findById(id);
    if (!found) {
        throw new NotFoundError('Fee voucher not found.');
    }
    return found;
}

export async function buildFeeVoucherPreview(
    studentId: string,
    billingMonth: string
): Promise<FeeVoucherPreview> {
    const student = await getStudentById(studentId);
    const [bookings, payments, tutors, activeSub] = await Promise.all([
        listBookings(),
        listPayments(),
        listTutors(),
        getActiveSubscriptionForStudent(student.email),
    ]);

    const studentMonthBookings = bookings.filter((b) => {
        if (!matchBookingToStudent(b, student)) return false;
        const ym = extractYearMonth(b.date) ?? extractYearMonth(b.createdAt);
        return ym === billingMonth;
    });

    const tutorMap = new Map<
        string,
        {
            tutorId: string;
            tutorName: string;
            tutorSerial?: string;
            completedClasses: number;
            scheduledClasses: number;
            completedMinutes: number;
            scheduledMinutes: number;
            hourlyRate: number;
            courses: Set<string>;
        }
    >();

    for (const booking of studentMonthBookings) {
        const bucketKind = isIncludedBookingStatus(booking.status);
        if (!bucketKind) continue;

        const tutor = findTutorRecord(tutors, booking.tutorId, booking.tutorName);
        const tutorName = tutor?.name ?? booking.tutorName ?? student.assignedTutorName ?? 'Assigned Tutor';
        const tutorKey = tutor ? String(tutor.id) : booking.tutorId || tutorName.toLowerCase();
        const duration = Number.isFinite(booking.durationMinutes) && booking.durationMinutes > 0
            ? booking.durationMinutes
            : student.durationMinutes ?? 45;

        const existing = tutorMap.get(tutorKey) ?? {
            tutorId: tutor ? String(tutor.id) : booking.tutorId ?? tutorKey,
            tutorName,
            tutorSerial: tutor?.serialNumber,
            completedClasses: 0,
            scheduledClasses: 0,
            completedMinutes: 0,
            scheduledMinutes: 0,
            hourlyRate: tutor?.hourlyRate ?? 18,
            courses: new Set<string>(),
        };

        if (bucketKind === 'completed') {
            existing.completedClasses += 1;
            existing.completedMinutes += duration;
        } else {
            existing.scheduledClasses += 1;
            existing.scheduledMinutes += duration;
        }
        if (booking.course) existing.courses.add(booking.course);
        tutorMap.set(tutorKey, existing);
    }

    // If no classes logged yet in this month, include the student's assigned tutor so admin sees the assigned teacher.
    if (tutorMap.size === 0 && student.assignedTutorName) {
        const assignedTutor = findTutorRecord(tutors, student.assignedTutorId, student.assignedTutorName);
        const key = assignedTutor ? String(assignedTutor.id) : student.assignedTutorId || student.assignedTutorName;
        tutorMap.set(key, {
            tutorId: key,
            tutorName: assignedTutor?.name ?? student.assignedTutorName,
            tutorSerial: assignedTutor?.serialNumber,
            completedClasses: 0,
            scheduledClasses: 0,
            completedMinutes: 0,
            scheduledMinutes: 0,
            hourlyRate: assignedTutor?.hourlyRate ?? 18,
            courses: new Set<string>(student.course ? [student.course] : []),
        });
    }

    const tutorBreakdown: TutorMonthlyHoursItem[] = Array.from(tutorMap.values())
        .map((entry) => {
            const totalMinutes = entry.completedMinutes + entry.scheduledMinutes;
            const totalHours = round2(totalMinutes / 60);
            const totalClasses = entry.completedClasses + entry.scheduledClasses;
            return {
                tutorId: entry.tutorId,
                tutorName: entry.tutorName,
                ...(entry.tutorSerial ? { tutorSerial: entry.tutorSerial } : {}),
                completedClasses: entry.completedClasses,
                scheduledClasses: entry.scheduledClasses,
                totalClasses,
                completedMinutes: entry.completedMinutes,
                scheduledMinutes: entry.scheduledMinutes,
                totalMinutes,
                totalHours,
                hourlyRate: entry.hourlyRate,
                estimatedClassFee: round2(totalHours * entry.hourlyRate),
                courses: Array.from(entry.courses),
            };
        })
        .sort((a, b) => b.totalHours - a.totalHours || a.tutorName.localeCompare(b.tutorName));

    const completedMinutesAll = tutorBreakdown.reduce((sum, t) => sum + t.completedMinutes, 0);
    const scheduledMinutesAll = tutorBreakdown.reduce((sum, t) => sum + t.scheduledMinutes, 0);
    const completedHours = round2(completedMinutesAll / 60);
    const scheduledHours = round2(scheduledMinutesAll / 60);
    const totalHours = round2((completedMinutesAll + scheduledMinutesAll) / 60);
    const totalClasses = tutorBreakdown.reduce((sum, t) => sum + t.totalClasses, 0);

    const tutorNames =
        tutorBreakdown.length > 0
            ? tutorBreakdown
                  .map((t) =>
                      t.totalHours > 0 ? `${t.tutorName} (${t.totalHours}h)` : t.tutorName
                  )
                  .join(', ')
            : 'Unassigned';

    const hourlyCalculatedFee = round2(
        tutorBreakdown.reduce((sum, t) => sum + t.estimatedClassFee, 0)
    );
    const monthlyPlanFee = round2(
        activeSub?.price && activeSub.price > 0
            ? activeSub.price
            : student.feeAmount > 0
              ? student.feeAmount
              : hourlyCalculatedFee
    );
    const recommendedTotalFee = monthlyPlanFee > 0 ? monthlyPlanFee : hourlyCalculatedFee;

    const studentEmailLower = student.email.toLowerCase().trim();
    const monthPayments = payments.filter((p: PaymentRecord) => {
        if (p.studentEmail.toLowerCase().trim() !== studentEmailLower) return false;
        const ym = extractYearMonth(p.verifiedAt ?? p.createdAt);
        return ym === billingMonth;
    });

    const confirmedMonthPayments = monthPayments.filter((p) => p.status === 'Confirmed');
    const confirmedSum = round2(
        confirmedMonthPayments.reduce((sum, p) => sum + Number(p.amount || 0), 0)
    );

    const studentFeePaidMonth = extractYearMonth(student.feePaidAt);
    const fallbackPaidFromStudentRecord =
        confirmedMonthPayments.length === 0 &&
        monthPayments.length === 0 &&
        student.feeStatus === 'Paid' &&
        (!studentFeePaidMonth || studentFeePaidMonth === billingMonth)
            ? round2(student.feeAmount || recommendedTotalFee)
            : 0;

    const submittedFee = confirmedSum > 0 ? confirmedSum : fallbackPaidFromStudentRecord;
    const pendingFee = Math.max(0, round2(recommendedTotalFee - submittedFee));

    return {
        studentId: String(student.id),
        studentSerial: student.serialNumber,
        studentName: student.name,
        studentEmail: student.email,
        course: student.course,
        billingMonth,
        billingMonthLabel: formatBillingMonthLabel(billingMonth),
        assignedTutorName: student.assignedTutorName ?? tutorBreakdown[0]?.tutorName ?? 'Unassigned',
        tutorNames,
        tutorBreakdown,
        totalClasses,
        completedHours,
        scheduledHours,
        totalHours,
        planName: activeSub?.planName ?? `${student.course} Monthly Plan`,
        monthlyPlanFee,
        hourlyCalculatedFee,
        recommendedTotalFee,
        submittedFee,
        pendingFee,
        status: computeVoucherStatus(recommendedTotalFee, submittedFee),
        confirmedPaymentsCount: confirmedMonthPayments.length,
    };
}

export async function issueFeeVoucher(
    input: CreateFeeVoucherInput,
    actor: { email: string; name: string }
): Promise<FeeVoucherRecord> {
    const preview = await buildFeeVoucherPreview(input.studentId, input.billingMonth);
    const existing = await voucherRepo.readAll();

    const defaultTotal =
        input.billingBasis === 'hourly' && preview.hourlyCalculatedFee > 0
            ? preview.hourlyCalculatedFee
            : preview.recommendedTotalFee;

    const totalHours = round2(input.totalHours ?? preview.totalHours);
    const totalFee = round2(input.totalFee ?? defaultTotal);
    const submittedFee = round2(input.submittedFee ?? preview.submittedFee);

    if (submittedFee > totalFee && totalFee > 0) {
        throw new ValidationError('Submitted fee cannot exceed the total fee.');
    }

    const pendingFee = Math.max(0, round2(totalFee - submittedFee));
    const status = computeVoucherStatus(totalFee, submittedFee);
    const voucherNumber = generateNextSerial(
        existing.map((v) => ({ serialNumber: v.voucherNumber })),
        'VCH'
    );
    const nowIso = new Date().toISOString();

    const voucher: FeeVoucherRecord = {
        id: `vch_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        voucherNumber,
        studentId: preview.studentId,
        studentSerial: preview.studentSerial,
        studentName: preview.studentName,
        studentEmail: preview.studentEmail,
        course: preview.course,
        billingMonth: preview.billingMonth,
        billingMonthLabel: preview.billingMonthLabel,
        tutorNames: preview.tutorNames,
        tutorBreakdown: preview.tutorBreakdown,
        totalClasses: preview.totalClasses,
        completedHours: preview.completedHours,
        scheduledHours: preview.scheduledHours,
        totalHours,
        planName: preview.planName,
        totalFee,
        submittedFee,
        pendingFee,
        status,
        signatureName: input.signatureName ?? actor.name,
        authorizedBy: actor.email,
        dueDate: input.dueDate ?? defaultDueDateForMonth(preview.billingMonth),
        ...(input.notes ? { notes: input.notes } : {}),
        issuedAt: getCurrentAbbreviatedDate(),
        createdAt: nowIso,
    };

    await voucherRepo.writeAll([voucher, ...existing]);

    await logAuditEvent({
        actorEmail: actor.email,
        actorRole: 'admin',
        action: 'fee_voucher_issued',
        entityType: 'fee_voucher',
        entityId: voucher.voucherNumber,
        details: {
            studentName: voucher.studentName,
            billingMonth: voucher.billingMonth,
            totalHours: voucher.totalHours,
            totalFee: voucher.totalFee,
            submittedFee: voucher.submittedFee,
            pendingFee: voucher.pendingFee,
        },
    });

    return voucher;
}

export async function updateFeeVoucher(
    id: string,
    updates: UpdateFeeVoucherInput,
    actorEmail: string
): Promise<FeeVoucherRecord> {
    const all = await voucherRepo.readAll();
    const index = all.findIndex((v) => v.id === id || v.voucherNumber === id);
    if (index === -1) {
        throw new NotFoundError('Fee voucher not found.');
    }

    const current = all[index];
    const nextTotalFee = round2(updates.totalFee ?? current.totalFee);
    let nextSubmittedFee = round2(updates.submittedFee ?? current.submittedFee);

    if (updates.action === 'mark_paid') {
        nextSubmittedFee = nextTotalFee;
    }

    if (nextSubmittedFee > nextTotalFee && nextTotalFee > 0) {
        throw new ValidationError('Submitted fee cannot exceed the total fee.');
    }

    const nextPendingFee = Math.max(0, round2(nextTotalFee - nextSubmittedFee));
    const nextStatus = updates.status ?? computeVoucherStatus(nextTotalFee, nextSubmittedFee);

    const updated: FeeVoucherRecord = {
        ...current,
        totalHours: round2(updates.totalHours ?? current.totalHours),
        totalFee: nextTotalFee,
        submittedFee: nextSubmittedFee,
        pendingFee: nextPendingFee,
        status: nextStatus,
        ...(updates.signatureName !== undefined ? { signatureName: updates.signatureName } : {}),
        ...(updates.notes !== undefined ? { notes: updates.notes } : {}),
        ...(updates.dueDate !== undefined ? { dueDate: updates.dueDate } : {}),
        updatedAt: new Date().toISOString(),
    };

    all[index] = updated;
    await voucherRepo.writeAll(all);

    await logAuditEvent({
        actorEmail,
        actorRole: 'admin',
        action: updates.action === 'mark_paid' ? 'fee_voucher_marked_paid' : 'fee_voucher_updated',
        entityType: 'fee_voucher',
        entityId: updated.voucherNumber,
        details: {
            status: updated.status,
            submittedFee: updated.submittedFee,
            pendingFee: updated.pendingFee,
        },
    });

    return updated;
}

export async function deleteFeeVoucher(id: string, actorEmail: string): Promise<void> {
    const all = await voucherRepo.readAll();
    const target = all.find((v) => v.id === id || v.voucherNumber === id);
    if (!target) {
        throw new NotFoundError('Fee voucher not found.');
    }

    await voucherRepo.writeAll(all.filter((v) => v.id !== target.id));

    await logAuditEvent({
        actorEmail,
        actorRole: 'admin',
        action: 'fee_voucher_deleted',
        entityType: 'fee_voucher',
        entityId: target.voucherNumber,
        details: { studentName: target.studentName },
    });
}

export async function listVoucherStudentsSummary(): Promise<
    Array<Pick<StudentRecord, 'id' | 'serialNumber' | 'name' | 'email' | 'course' | 'assignedTutorName' | 'feeAmount' | 'feeStatus'>>
> {
    const students = await listStudents();
    return students.map((s) => ({
        id: s.id,
        serialNumber: s.serialNumber,
        name: s.name,
        email: s.email,
        course: s.course,
        assignedTutorName: s.assignedTutorName,
        feeAmount: s.feeAmount,
        feeStatus: s.feeStatus,
    }));
}
