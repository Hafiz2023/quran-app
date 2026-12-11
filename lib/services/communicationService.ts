import { normalizeCourseName } from '@/lib/constants/academy';
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from '@/lib/errors';
import { JsonRepository } from '@/lib/repositories/jsonRepository';
import { getCurrentAbbreviatedDate } from '@/lib/utils/formatDate';
import type { CreateBookingInput, CreateMessageInput } from '@/lib/validators/communicationValidator';
import { logAuditEvent } from './auditService';
import { createLead, type LeadRecord } from './leadService';
import { createNotification } from './notificationService';
import { findBestMatchingTutor } from './replacementService';
import { generateNextSerial } from './serialHelper';
import { getPlatformSettings } from './settingsService';
import {
    adjustStudentCreditsByEmail,
    findStudentByEmail,
    upsertStudentAssignmentByEmail,
} from './studentService';
import {
    adjustSubscriptionCredits,
    getActiveSubscriptionForStudent,
    listPlans,
    type SubscriptionPlanRecord,
} from './subscriptionService';
import { logTutorHours, listTutors, type TutorRecord } from './tutorService';

export interface MessageRecord {
    id: number;
    sender: string;
    email: string;
    phone?: string;
    address?: string;
    subject: string;
    preview: string;
    fullMessage: string;
    time: string;
    unread: boolean;
    createdAt?: string;
}

export interface BookingRecord {
    id: number;
    bookingRef: string;
    serialNumber?: string;
    studentName: string;
    email: string;
    phone: string;
    course: string;
    plan: string;
    planId?: string;
    date: string;
    time: string;
    durationMinutes: number;
    tutorId?: string;
    tutorName?: string;
    originalTutorId?: string;
    originalTutorName?: string;
    studentLevel?: string;
    preferredLanguage?: string;
    submittedRole: 'student' | 'tutor';
    roleConfirmed: true;
    status: string;
    attendanceMarkedAt?: string;
    attendanceMarkedBy?: string;
    lessonNotes?: string;
    creditConsumed?: boolean;
    creditPreserved?: boolean;
    callPlatform?: 'Zoom' | 'Google Meet' | 'Microsoft Teams' | 'Qutor Classroom' | 'Phone / WhatsApp';
    callLink?: string;
    createdAt: string;
    updatedAt?: string;
}

export interface NewsletterRecord {
    id: number;
    email: string;
    subscribedAt: string;
}

const messageRepo = new JsonRepository<MessageRecord>('messages.json');
const bookingRepo = new JsonRepository<BookingRecord>('bookings.json');
const newsletterRepo = new JsonRepository<NewsletterRecord>('newsletter.json');

function isOccupyingSlot(status: string): boolean {
    return status === 'Confirmed' || status === 'Rescheduled';
}

export async function listMessages(): Promise<MessageRecord[]> {
    return messageRepo.readAll();
}

export async function createMessage(input: CreateMessageInput): Promise<MessageRecord[]> {
    const messages = await messageRepo.readAll();
    const preview =
        input.fullMessage.length > 90
            ? `${input.fullMessage.slice(0, 90)}...`
            : input.fullMessage;

    const record: MessageRecord = {
        id: Date.now(),
        sender: input.sender,
        email: input.email,
        ...(input.phone ? { phone: input.phone } : {}),
        ...(input.address ? { address: input.address } : {}),
        subject: input.subject,
        preview,
        fullMessage: input.fullMessage,
        time: getCurrentAbbreviatedDate(),
        unread: true,
        createdAt: new Date().toISOString(),
    };

    const updated = [record, ...messages];
    await messageRepo.writeAll(updated);

    if (input.submittedRole && input.roleConfirmed) {
        await createLead({
            fullName: input.sender,
            email: input.email,
            phoneNumber: input.phone,
            submittedRole: input.submittedRole,
            roleConfirmed: true,
            source: 'contact',
            durationMinutes: 60,
            notes: `${input.subject}: ${input.fullMessage}`,
        });
    }

    return updated;
}

export async function listBookings(): Promise<BookingRecord[]> {
    return bookingRepo.readAll();
}

export async function listBookingsForStudent(email: string): Promise<BookingRecord[]> {
    const normalized = email.toLowerCase().trim();
    const bookings = await bookingRepo.readAll();
    return bookings.filter((b) => b.email.toLowerCase() === normalized);
}

export async function listBookingsForTutor(tutorId: string, tutorName: string): Promise<BookingRecord[]> {
    const bookings = await bookingRepo.readAll();
    const normalizedName = tutorName.toLowerCase().trim();
    return bookings.filter(
        (b) =>
            (b.tutorId && String(b.tutorId) === String(tutorId)) ||
            (b.tutorName && b.tutorName.toLowerCase().trim() === normalizedName)
    );
}

function resolveMatchingPlan(
    plans: SubscriptionPlanRecord[],
    planId?: string,
    planLabel?: string
): SubscriptionPlanRecord | null {
    const candidates = [planId, planLabel]
        .map((v) => v?.trim().toLowerCase())
        .filter((v): v is string => Boolean(v));

    for (const raw of candidates) {
        if (raw.includes('trial')) return null;

        const exact = plans.find(
            (p) =>
                p.id.toLowerCase() === raw ||
                p.code.toLowerCase() === raw ||
                p.name.toLowerCase() === raw ||
                `${p.name} (${p.cadence})`.toLowerCase() === raw
        );
        if (exact) return exact;

        if (raw === 'basic' || raw === 'weekly') {
            return plans.find((p) => p.cadence === 'Weekly') ?? plans[0] ?? null;
        }
        if (raw === 'standard' || raw === 'monthly') {
            return (
                plans.find((p) => p.id === 'plan_monthly_standard') ??
                plans.find((p) => p.cadence === 'Monthly') ??
                null
            );
        }
        if (raw === 'premium' || raw === 'hifz') {
            return (
                plans.find((p) => p.id === 'plan_monthly_hifz') ??
                plans.find((p) => p.name.toLowerCase().includes('hifz')) ??
                null
            );
        }
        if (raw === 'yearly' || raw === 'scholar') {
            return plans.find((p) => p.cadence === 'Yearly') ?? null;
        }

        const partial = plans.find(
            (p) =>
                p.name.toLowerCase().includes(raw) ||
                raw.includes(p.name.toLowerCase())
        );
        if (partial) return partial;
    }

    return null;
}

export async function listBusySlotSummaries(): Promise<
    Array<{ tutorId: string | null; date: string; time: string }>
> {
    const bookings = await bookingRepo.readAll();
    return bookings
        .filter((b) => isOccupyingSlot(b.status))
        .map((b) => ({
            tutorId: b.tutorId ? String(b.tutorId) : null,
            date: b.date,
            time: b.time,
        }));
}

export async function createBooking(
    input: CreateBookingInput & { preferredLanguage?: string; studentLevel?: string },
    idempotencyKey?: string
): Promise<{ booking: BookingRecord; lead: LeadRecord }> {
    const [bookings, allPlans, allTutors] = await Promise.all([
        bookingRepo.readAll(),
        listPlans(true),
        listTutors(),
    ]);
    const normalizedEmail = input.email.toLowerCase().trim();
    const normalizedCourse = normalizeCourseName(input.course);
    const matchedPlan = resolveMatchingPlan(allPlans, input.planId, input.plan);
    const resolvedPlanName = matchedPlan
        ? `${matchedPlan.name} (${matchedPlan.cadence})`
        : input.plan;

    // Prevent student double-booking on same date & time
    const studentConflict = bookings.find(
        (b) =>
            isOccupyingSlot(b.status) &&
            b.email.toLowerCase() === normalizedEmail &&
            b.date === input.date &&
            b.time === input.time
    );
    if (studentConflict) {
        throw new ConflictError(
            `You already have a confirmed class (${studentConflict.bookingRef}) on ${input.date} at ${input.time}.`
        );
    }

    const studentProfile = await findStudentByEmail(normalizedEmail);
    const studentLevel = input.studentLevel ?? studentProfile?.learningLevel ?? 'Beginner';
    const preferredLanguage = input.preferredLanguage ?? studentProfile?.preferredLanguage ?? 'English';

    let resolvedTutor: TutorRecord | null = null;
    const requestedTutorId = input.tutorId?.trim();

    if (requestedTutorId && requestedTutorId.toLowerCase() !== 'auto') {
        const match = allTutors.find(
            (t) =>
                String(t.id) === requestedTutorId ||
                t.serialNumber?.toLowerCase() === requestedTutorId.toLowerCase() ||
                t.name.toLowerCase() === requestedTutorId.toLowerCase()
        );
        if (!match || match.status !== 'Active') {
            throw new ValidationError('Selected tutor is not active or available.');
        }
        const tutorConflict = bookings.find(
            (b) =>
                isOccupyingSlot(b.status) &&
                String(b.tutorId) === String(match.id) &&
                b.date === input.date &&
                b.time === input.time
        );
        if (tutorConflict) {
            throw new ConflictError(
                `${match.name} is already booked on ${input.date} at ${input.time}. Please choose another slot or select Auto-Assign.`
            );
        }
        resolvedTutor = match;
    } else {
        if (!requestedTutorId && input.tutorName?.trim()) {
            const byName = allTutors.find(
                (t) =>
                    t.status === 'Active' &&
                    t.name.toLowerCase() === input.tutorName!.trim().toLowerCase()
            );
            const hasConflict =
                byName &&
                bookings.some(
                    (b) =>
                        isOccupyingSlot(b.status) &&
                        String(b.tutorId) === String(byName.id) &&
                        b.date === input.date &&
                        b.time === input.time
                );
            if (byName && !hasConflict) {
                resolvedTutor = byName;
            }
        }

        if (!resolvedTutor) {
            resolvedTutor = await findBestMatchingTutor({
                course: normalizedCourse,
                studentLevel,
                preferredLanguage,
                date: input.date,
                time: input.time,
            });
        }

        if (!resolvedTutor && requestedTutorId === 'auto') {
            throw new ConflictError(
                `No verified tutor is available for ${normalizedCourse} on ${input.date} at ${input.time}. Please try a different slot.`
            );
        }
    }

    // Handle subscription credits when booking a paid plan class
    let creditConsumed = false;
    const isTrial = resolvedPlanName.toLowerCase().includes('trial');
    if (!isTrial && input.submittedRole === 'student') {
        const activeSub = await getActiveSubscriptionForStudent(normalizedEmail);
        if (activeSub) {
            await adjustSubscriptionCredits(normalizedEmail, -1);
            await adjustStudentCreditsByEmail(normalizedEmail, -1);
            creditConsumed = true;
        } else if (studentProfile && studentProfile.remainingCredits > 0) {
            await adjustStudentCreditsByEmail(normalizedEmail, -1);
            creditConsumed = true;
        }
    }

    const bookingRef = generateNextSerial(
        bookings.map((b) => ({ serialNumber: b.bookingRef })),
        'BK'
    );

    const record: BookingRecord = {
        id: Date.now(),
        bookingRef,
        studentName: input.studentName,
        email: normalizedEmail,
        phone: input.phone,
        course: normalizedCourse,
        plan: resolvedPlanName,
        ...(matchedPlan ? { planId: matchedPlan.id } : {}),
        date: input.date,
        time: input.time,
        durationMinutes: input.durationMinutes,
        ...(resolvedTutor
            ? { tutorId: String(resolvedTutor.id), tutorName: resolvedTutor.name }
            : input.tutorName
              ? { tutorName: input.tutorName }
              : {}),
        studentLevel,
        preferredLanguage,
        submittedRole: input.submittedRole,
        roleConfirmed: true,
        status: 'Confirmed',
        creditConsumed,
        creditPreserved: true,
        createdAt: new Date().toISOString(),
    };

    await bookingRepo.writeAll([record, ...bookings]);

    const { lead } = await createLead(
        {
            fullName: input.studentName,
            email: normalizedEmail,
            phoneNumber: input.phone,
            submittedRole: input.submittedRole,
            roleConfirmed: true,
            course: normalizedCourse,
            plan: resolvedPlanName,
            selectedTutorId: record.tutorId,
            selectedTutorName: record.tutorName,
            preferredDate: input.date,
            preferredTime: input.time,
            durationMinutes: input.durationMinutes,
            source: 'book_trial',
        },
        { idempotencyKey }
    );

    if (input.submittedRole === 'student') {
        await upsertStudentAssignmentByEmail(normalizedEmail, {
            name: input.studentName,
            course: normalizedCourse,
            phoneNumber: input.phone,
            assignedTutorId: record.tutorId,
            assignedTutorName: record.tutorName,
            preferredTimeSlot: `${input.date} · ${input.time}`,
            durationMinutes: input.durationMinutes,
            ...(matchedPlan
                ? {
                      feeAmount: matchedPlan.price,
                      weeklyClassCount: matchedPlan.classesPerWeek,
                  }
                : {}),
        });
    }

    // Send booking notifications
    await createNotification({
        recipientEmail: normalizedEmail,
        recipientRole: 'student',
        title: 'Class Confirmed',
        message: `Your ${record.course} class (${record.bookingRef}) with ${record.tutorName ?? 'Assigned Tutor'} is scheduled for ${record.date} at ${record.time}.`,
        category: 'booking',
        actionUrl: '/dashboard',
    });

    if (resolvedTutor) {
        await createNotification({
            recipientEmail: resolvedTutor.email,
            recipientRole: 'tutor',
            title: 'New Class Booked',
            message: `${record.studentName} booked ${record.course} (${record.bookingRef}) on ${record.date} at ${record.time}.`,
            category: 'booking',
            actionUrl: '/dashboard',
        });
    }

    await logAuditEvent({
        actorEmail: normalizedEmail,
        actorRole: input.submittedRole,
        action: 'booking_created',
        entityType: 'booking',
        entityId: record.bookingRef,
        details: {
            course: record.course,
            tutorName: record.tutorName,
            date: record.date,
            time: record.time,
            creditConsumed,
        },
    });

    return { booking: record, lead };
}

export async function cancelBookingByActor(input: {
    bookingId: number;
    actorEmail: string;
    actorRole: 'student' | 'tutor' | 'admin';
    reason?: string;
}): Promise<BookingRecord> {
    const bookings = await bookingRepo.readAll();
    const idx = bookings.findIndex((b) => Number(b.id) === Number(input.bookingId));
    if (idx === -1) {
        throw new NotFoundError('Booking not found.');
    }

    const current = bookings[idx];
    if (input.actorRole === 'student' && current.email.toLowerCase() !== input.actorEmail.toLowerCase()) {
        throw new ForbiddenError('You can only cancel your own classes.');
    }

    if (current.status === 'Completed' || current.status === 'Cancelled') {
        throw new ValidationError(`Class is already ${current.status}.`);
    }

    // Check cancellation window policy for students
    const settings = await getPlatformSettings();
    const classTimestamp = Date.parse(`${current.date} ${current.time}`);
    const hoursUntilClass = Number.isFinite(classTimestamp)
        ? (classTimestamp - Date.now()) / (1000 * 60 * 60)
        : 999;

    const withinPolicy = input.actorRole !== 'student' || hoursUntilClass >= settings.cancellationWindowHours;

    // Preserve/refund paid credit if cancelled within policy (or if cancelled by tutor/admin)
    if (current.creditConsumed && withinPolicy) {
        await adjustSubscriptionCredits(current.email, 1).catch(() => null);
        await adjustStudentCreditsByEmail(current.email, 1).catch(() => null);
    }

    const updated: BookingRecord = {
        ...current,
        status: 'Cancelled',
        lessonNotes: input.reason
            ? `Cancelled (${input.actorRole}): ${input.reason}`
            : current.lessonNotes,
        creditPreserved: withinPolicy,
        updatedAt: new Date().toISOString(),
    };
    bookings[idx] = updated;
    await bookingRepo.writeAll(bookings);

    await createNotification({
        recipientEmail: current.email,
        recipientRole: 'student',
        title: 'Class Cancelled',
        message: `Class ${current.bookingRef} (${current.date} · ${current.time}) was cancelled. ${withinPolicy && current.creditConsumed ? 'Your class credit was refunded.' : ''}`,
        category: 'booking',
        actionUrl: '/dashboard',
    });

    await logAuditEvent({
        actorEmail: input.actorEmail,
        actorRole: input.actorRole,
        action: 'booking_cancelled',
        entityType: 'booking',
        entityId: current.bookingRef,
        details: { withinPolicy, creditRefunded: Boolean(current.creditConsumed && withinPolicy) },
    });

    return updated;
}

export async function rescheduleBookingByActor(input: {
    bookingId: number;
    newDate: string;
    newTime: string;
    actorEmail: string;
    actorRole: 'student' | 'tutor' | 'admin';
    newTutorId?: string;
}): Promise<BookingRecord> {
    const bookings = await bookingRepo.readAll();
    const idx = bookings.findIndex((b) => Number(b.id) === Number(input.bookingId));
    if (idx === -1) {
        throw new NotFoundError('Booking not found.');
    }

    const current = bookings[idx];
    if (input.actorRole === 'student' && current.email.toLowerCase() !== input.actorEmail.toLowerCase()) {
        throw new ForbiddenError('You can only reschedule your own classes.');
    }

    if (current.status === 'Completed' || current.status === 'Cancelled') {
        throw new ValidationError(`Cannot reschedule a ${current.status} class.`);
    }

    // Check student double-booking
    const studentConflict = bookings.find(
        (b) =>
            Number(b.id) !== Number(current.id) &&
            isOccupyingSlot(b.status) &&
            b.email.toLowerCase() === current.email.toLowerCase() &&
            b.date === input.newDate &&
            b.time === input.newTime
    );
    if (studentConflict) {
        throw new ConflictError(`You already have another class on ${input.newDate} at ${input.newTime}.`);
    }

    let targetTutorId = input.newTutorId ?? current.tutorId;
    let targetTutorName = current.tutorName;

    if (!targetTutorId || targetTutorId === 'auto' || current.status === 'Needs Reschedule') {
        const matched = await findBestMatchingTutor({
            course: current.course,
            studentLevel: current.studentLevel,
            preferredLanguage: current.preferredLanguage,
            date: input.newDate,
            time: input.newTime,
        });
        if (!matched) {
            throw new ConflictError(`No tutor is available for ${current.course} on ${input.newDate} at ${input.newTime}.`);
        }
        targetTutorId = String(matched.id);
        targetTutorName = matched.name;
    } else {
        const allTutors = await listTutors();
        const tutor = allTutors.find((t) => String(t.id) === String(targetTutorId));
        if (!tutor || tutor.status !== 'Active') {
            throw new ValidationError('Selected tutor is unavailable.');
        }
        const tutorConflict = bookings.find(
            (b) =>
                Number(b.id) !== Number(current.id) &&
                isOccupyingSlot(b.status) &&
                String(b.tutorId) === String(targetTutorId) &&
                b.date === input.newDate &&
                b.time === input.newTime
        );
        if (tutorConflict) {
            throw new ConflictError(`${tutor.name} is already booked on ${input.newDate} at ${input.newTime}.`);
        }
        targetTutorName = tutor.name;
    }

    const updated: BookingRecord = {
        ...current,
        date: input.newDate,
        time: input.newTime,
        tutorId: targetTutorId,
        tutorName: targetTutorName,
        status: 'Confirmed',
        creditPreserved: true,
        updatedAt: new Date().toISOString(),
    };
    bookings[idx] = updated;
    await bookingRepo.writeAll(bookings);

    await createNotification({
        recipientEmail: current.email,
        recipientRole: 'student',
        title: 'Class Rescheduled',
        message: `Class ${current.bookingRef} moved to ${input.newDate} at ${input.newTime} with ${targetTutorName}.`,
        category: 'booking',
        actionUrl: '/dashboard',
    });

    await logAuditEvent({
        actorEmail: input.actorEmail,
        actorRole: input.actorRole,
        action: 'booking_rescheduled',
        entityType: 'booking',
        entityId: current.bookingRef,
        details: { newDate: input.newDate, newTime: input.newTime, tutorName: targetTutorName },
    });

    return updated;
}

export async function updateBookingCallDetails(input: {
    bookingId: number;
    callPlatform: BookingRecord['callPlatform'];
    callLink?: string;
    actorEmail: string;
}): Promise<BookingRecord> {
    const bookings = await bookingRepo.readAll();
    const idx = bookings.findIndex((b) => Number(b.id) === Number(input.bookingId));
    if (idx === -1) {
        throw new NotFoundError('Booking not found.');
    }

    const nowIso = new Date().toISOString();
    const updated: BookingRecord = {
        ...bookings[idx],
        callPlatform: input.callPlatform,
        ...(input.callLink ? { callLink: input.callLink } : { callLink: undefined }),
        updatedAt: nowIso,
    };
    bookings[idx] = updated;
    await bookingRepo.writeAll(bookings);

    await createNotification({
        recipientEmail: updated.email,
        recipientRole: 'student',
        title: 'Class Joining Details Added',
        message: `Joining details for ${updated.bookingRef} are available: ${input.callPlatform}${input.callLink ? ` - ${input.callLink}` : ''}.`,
        category: 'booking',
        actionUrl: '/dashboard',
    });

    if (updated.tutorId) {
        const tutors = await listTutors();
        const tutor = tutors.find((item) => String(item.id) === String(updated.tutorId));
        if (tutor) {
            await createNotification({
                recipientEmail: tutor.email,
                recipientRole: 'tutor',
                title: 'Class Joining Details Added',
                message: `Joining details for ${updated.bookingRef} with ${updated.studentName} are available: ${input.callPlatform}${input.callLink ? ` - ${input.callLink}` : ''}.`,
                category: 'booking',
                actionUrl: '/dashboard',
            });
        }
    }

    await logAuditEvent({
        actorEmail: input.actorEmail,
        actorRole: 'admin',
        action: 'booking_joining_details_updated',
        entityType: 'booking',
        entityId: updated.bookingRef,
        details: { callPlatform: input.callPlatform, callLink: input.callLink },
    });

    return updated;
}

export async function markBookingAttendance(input: {
    bookingId: number;
    status: 'Completed' | 'Student Absent' | 'Tutor Absent' | 'Cancelled';
    actorEmail: string;
    actorRole: 'tutor' | 'admin';
    lessonNotes?: string;
    progressLabel?: string;
    progressPercent?: number;
}): Promise<BookingRecord> {
    const bookings = await bookingRepo.readAll();
    const idx = bookings.findIndex((b) => Number(b.id) === Number(input.bookingId));
    if (idx === -1) {
        throw new NotFoundError('Booking not found.');
    }

    const current = bookings[idx];
    if (input.actorRole === 'tutor') {
        const tutors = await listTutors();
        const tutor = tutors.find((t) => t.email.toLowerCase() === input.actorEmail.toLowerCase());
        if (!tutor || String(current.tutorId) !== String(tutor.id)) {
            throw new ForbiddenError('You can only mark attendance for classes assigned to you.');
        }
    }

    const wasAlreadyCompleted = current.status === 'Completed';
    const nowIso = new Date().toISOString();

    const updated: BookingRecord = {
        ...current,
        status: input.status,
        attendanceMarkedAt: nowIso,
        attendanceMarkedBy: input.actorEmail,
        ...(input.lessonNotes ? { lessonNotes: input.lessonNotes } : {}),
        updatedAt: nowIso,
    };
    bookings[idx] = updated;
    await bookingRepo.writeAll(bookings);

    // Log verified teaching hours ONLY when transitioning into Completed
    if (input.status === 'Completed' && !wasAlreadyCompleted && current.tutorId) {
        const hours = Number((current.durationMinutes / 60).toFixed(2));
        await logTutorHours(String(current.tutorId), hours).catch(() => null);
    }

    // Update student learning progress when Completed
    if (input.status === 'Completed') {
        const student = await findStudentByEmail(current.email);
        const nextPercent =
            input.progressPercent ?? Math.min(100, (student?.progressPercent ?? 15) + 5);
        await upsertStudentAssignmentByEmail(current.email, {
            progress: input.progressLabel ?? input.lessonNotes ?? `Completed ${current.bookingRef}`,
            progressPercent: nextPercent,
        });
    }

    await createNotification({
        recipientEmail: current.email,
        recipientRole: 'student',
        title: `Class ${input.status}`,
        message: `Your class ${current.bookingRef} (${current.course}) was marked ${input.status}.${input.lessonNotes ? ` Notes: ${input.lessonNotes}` : ''}`,
        category: 'booking',
        actionUrl: '/dashboard',
    });

    await logAuditEvent({
        actorEmail: input.actorEmail,
        actorRole: input.actorRole,
        action: 'booking_attendance_marked',
        entityType: 'booking',
        entityId: current.bookingRef,
        details: { status: input.status, lessonNotes: input.lessonNotes },
    });

    return updated;
}

export async function subscribeNewsletter(email: string): Promise<NewsletterRecord> {
    const items = await newsletterRepo.readAll();
    const normalized = email.toLowerCase().trim();
    const existing = items.find((item) => item.email.toLowerCase() === normalized);
    if (existing) return existing;

    const record: NewsletterRecord = {
        id: Date.now(),
        email: normalized,
        subscribedAt: new Date().toISOString(),
    };
    await newsletterRepo.writeAll([record, ...items]);
    return record;
}
