import { normalizeCourseName } from '@/lib/constants/academy';
import { NotFoundError } from '@/lib/errors';
import { JsonRepository } from '@/lib/repositories/jsonRepository';
import { logAuditEvent } from './auditService';
import { createNotification } from './notificationService';
import { findStudentByEmail } from './studentService';
import { listTutors, type TutorRecord } from './tutorService';

export interface ReplacementHistoryRecord {
    id: string;
    bookingId: number;
    bookingRef: string;
    studentEmail: string;
    studentName: string;
    course: string;
    studentLevel: string;
    date: string;
    time: string;
    originalTutorId: string;
    originalTutorName: string;
    replacementTutorId?: string;
    replacementTutorName?: string;
    reason: string;
    outcome: 'Replaced' | 'Reschedule Required';
    creditsPreserved: boolean;
    createdAt: string;
}

export interface TutorLeaveRecord {
    id: string;
    tutorId: string;
    tutorName: string;
    tutorEmail: string;
    date: string;
    timeSlot?: string;
    reason: string;
    status: 'Pending' | 'Approved' | 'Rejected';
    replacementsTriggered: number;
    createdAt: string;
}

export interface MinimalBookingForMatch {
    id: number;
    bookingRef: string;
    studentName: string;
    email: string;
    course: string;
    date: string;
    time: string;
    durationMinutes: number;
    tutorId?: string;
    tutorName?: string;
    originalTutorId?: string;
    originalTutorName?: string;
    studentLevel?: string;
    preferredLanguage?: string;
    status: string;
    creditConsumed?: boolean;
    creditPreserved?: boolean;
}

const replacementRepo = new JsonRepository<ReplacementHistoryRecord>('replacement_history.json');
const leaveRepo = new JsonRepository<TutorLeaveRecord>('tutor_leaves.json');
const bookingRepo = new JsonRepository<MinimalBookingForMatch>('bookings.json');

export async function listReplacementHistory(): Promise<ReplacementHistoryRecord[]> {
    return replacementRepo.readAll();
}

export async function listTutorLeaves(tutorEmail?: string): Promise<TutorLeaveRecord[]> {
    const all = await leaveRepo.readAll();
    if (!tutorEmail) return all;
    const normalized = tutorEmail.toLowerCase().trim();
    return all.filter((l) => l.tutorEmail.toLowerCase() === normalized);
}

function isBookingOccupyingSlot(status: string): boolean {
    return status === 'Confirmed' || status === 'Rescheduled';
}

export function scoreTutorMatch(
    tutor: TutorRecord,
    criteria: {
        course: string;
        studentLevel?: string;
        preferredLanguage?: string;
        time: string;
    }
): number {
    let score = 0;
    const targetCourse = normalizeCourseName(criteria.course).toLowerCase();
    const tutorSubjects = tutor.subjects.map((s) => normalizeCourseName(s).toLowerCase());
    const coursesRaw = (tutor.courses ?? '').toLowerCase();

    if (tutorSubjects.includes(targetCourse) || coursesRaw.includes(targetCourse)) {
        score += 50;
    }

    if (tutor.verificationStatus === 'Verified') score += 20;
    score += Math.min(15, tutor.experienceYears * 1.5);
    score += Math.min(15, tutor.rating * 3);

    if (criteria.preferredLanguage) {
        const langLower = criteria.preferredLanguage.toLowerCase();
        if (tutor.languages.some((l) => l.toLowerCase() === langLower)) {
            score += 18;
        }
    }

    if (criteria.studentLevel?.toLowerCase() === 'advanced' || targetCourse.includes('hifz') || targetCourse.includes('tafseer')) {
        if (tutor.qualifications.toLowerCase().includes('ijazah') || tutor.qualifications.toLowerCase().includes('hafiz')) {
            score += 12;
        }
    }

    if (tutor.availabilitySlots.includes(criteria.time)) {
        score += 10;
    }

    return score;
}

export async function findBestMatchingTutor(criteria: {
    course: string;
    studentLevel?: string;
    preferredLanguage?: string;
    date: string;
    time: string;
    excludeTutorIds?: string[];
}): Promise<TutorRecord | null> {
    const [tutors, bookings, leaves] = await Promise.all([
        listTutors(),
        bookingRepo.readAll(),
        leaveRepo.readAll(),
    ]);

    const excluded = new Set((criteria.excludeTutorIds ?? []).map((id) => String(id)));

    const candidates = tutors.filter((tutor) => {
        if (tutor.status !== 'Active' || !tutor.isAvailable) return false;
        if (excluded.has(String(tutor.id))) return false;

        // Check if tutor is on approved leave for this date (and slot if specified)
        const onLeave = leaves.some(
            (leave) =>
                leave.status === 'Approved' &&
                String(leave.tutorId) === String(tutor.id) &&
                leave.date === criteria.date &&
                (!leave.timeSlot || leave.timeSlot === criteria.time)
        );
        if (onLeave) return false;

        // Double booking prevention: ensure tutor has no Confirmed/Rescheduled class at same date & time
        const hasConflict = bookings.some(
            (b) =>
                isBookingOccupyingSlot(b.status) &&
                String(b.tutorId) === String(tutor.id) &&
                b.date === criteria.date &&
                b.time === criteria.time
        );
        if (hasConflict) return false;

        return true;
    });

    if (candidates.length === 0) return null;

    const ranked = [...candidates].sort(
        (a, b) => scoreTutorMatch(b, criteria) - scoreTutorMatch(a, criteria)
    );

    return ranked[0] ?? null;
}

export async function replaceTutorForBooking(input: {
    bookingId: number;
    reason: string;
    actorEmail: string;
}): Promise<{
    outcome: 'Replaced' | 'Reschedule Required';
    replacementRecord: ReplacementHistoryRecord;
    replacementTutor?: TutorRecord;
}> {
    const bookings = await bookingRepo.readAll();
    const idx = bookings.findIndex((b) => Number(b.id) === Number(input.bookingId));
    if (idx === -1) {
        throw new NotFoundError('Booking not found for replacement.');
    }

    const booking = bookings[idx];
    const studentProfile = await findStudentByEmail(booking.email);
    const studentLevel = booking.studentLevel ?? studentProfile?.learningLevel ?? 'Beginner';
    const preferredLanguage = booking.preferredLanguage ?? studentProfile?.preferredLanguage ?? 'English';

    const originalTutorId = String(booking.tutorId ?? 'unassigned');
    const originalTutorName = booking.tutorName ?? 'Previous Tutor';

    const nextTutor = await findBestMatchingTutor({
        course: booking.course,
        studentLevel,
        preferredLanguage,
        date: booking.date,
        time: booking.time,
        excludeTutorIds: originalTutorId !== 'unassigned' ? [originalTutorId] : [],
    });

    const historyAll = await replacementRepo.readAll();
    const nowIso = new Date().toISOString();

    if (nextTutor) {
        const updatedBooking: MinimalBookingForMatch = {
            ...booking,
            originalTutorId: booking.originalTutorId ?? originalTutorId,
            originalTutorName: booking.originalTutorName ?? originalTutorName,
            tutorId: String(nextTutor.id),
            tutorName: nextTutor.name,
            studentLevel,
            preferredLanguage,
            status: 'Confirmed',
            creditPreserved: true,
        };
        bookings[idx] = updatedBooking;
        await bookingRepo.writeAll(bookings);

        const replacementRecord: ReplacementHistoryRecord = {
            id: `rep_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            bookingId: booking.id,
            bookingRef: booking.bookingRef,
            studentEmail: booking.email,
            studentName: booking.studentName,
            course: booking.course,
            studentLevel,
            date: booking.date,
            time: booking.time,
            originalTutorId,
            originalTutorName,
            replacementTutorId: String(nextTutor.id),
            replacementTutorName: nextTutor.name,
            reason: input.reason,
            outcome: 'Replaced',
            creditsPreserved: true,
            createdAt: nowIso,
        };
        await replacementRepo.writeAll([replacementRecord, ...historyAll]);

        // Notify student & replacement tutor
        await Promise.all([
            createNotification({
                recipientEmail: booking.email,
                recipientRole: 'student',
                title: 'Tutor Automatically Replaced',
                message: `Your ${booking.course} class (${booking.bookingRef}) on ${booking.date} at ${booking.time} has been reassigned from ${originalTutorName} to ${nextTutor.name}. Your paid class credit is fully preserved.`,
                category: 'replacement',
                actionUrl: '/dashboard',
            }),
            createNotification({
                recipientEmail: nextTutor.email,
                recipientRole: 'tutor',
                title: 'New Replacement Class Assigned',
                message: `You have been matched as replacement tutor for ${booking.studentName} (${booking.course} · ${studentLevel}) on ${booking.date} at ${booking.time}.`,
                category: 'replacement',
                actionUrl: '/dashboard',
            }),
            logAuditEvent({
                actorEmail: input.actorEmail,
                actorRole: 'system',
                action: 'tutor_auto_replaced',
                entityType: 'booking',
                entityId: booking.bookingRef,
                details: {
                    originalTutorName,
                    replacementTutorName: nextTutor.name,
                    reason: input.reason,
                    creditsPreserved: true,
                },
            }),
        ]);

        return {
            outcome: 'Replaced',
            replacementRecord,
            replacementTutor: nextTutor,
        };
    }

    // No suitable tutor available: preserve paid credits & allow student reschedule
    const updatedBooking: MinimalBookingForMatch = {
        ...booking,
        originalTutorId: booking.originalTutorId ?? originalTutorId,
        originalTutorName: booking.originalTutorName ?? originalTutorName,
        tutorId: undefined,
        tutorName: 'Awaiting Reschedule',
        studentLevel,
        preferredLanguage,
        status: 'Needs Reschedule',
        creditPreserved: true,
    };
    bookings[idx] = updatedBooking;
    await bookingRepo.writeAll(bookings);

    const replacementRecord: ReplacementHistoryRecord = {
        id: `rep_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        bookingId: booking.id,
        bookingRef: booking.bookingRef,
        studentEmail: booking.email,
        studentName: booking.studentName,
        course: booking.course,
        studentLevel,
        date: booking.date,
        time: booking.time,
        originalTutorId,
        originalTutorName,
        reason: input.reason,
        outcome: 'Reschedule Required',
        creditsPreserved: true,
        createdAt: nowIso,
    };
    await replacementRepo.writeAll([replacementRecord, ...historyAll]);

    await Promise.all([
        createNotification({
            recipientEmail: booking.email,
            recipientRole: 'student',
            title: 'Please Reschedule Your Class (Credits Preserved)',
            message: `${originalTutorName} is unavailable for ${booking.bookingRef} (${booking.date} · ${booking.time}) and no matching tutor was open in that slot. Your paid class credit is protected — please choose a new slot.`,
            category: 'replacement',
            actionUrl: '/dashboard',
        }),
        createNotification({
            recipientEmail: 'all-admins',
            recipientRole: 'admin',
            title: 'Replacement Unmatched — Reschedule Needed',
            message: `Booking ${booking.bookingRef} (${booking.studentName}) requires manual reschedule after ${originalTutorName} became unavailable.`,
            category: 'replacement',
            actionUrl: '/admin/bookings',
        }),
        logAuditEvent({
            actorEmail: input.actorEmail,
            actorRole: 'system',
            action: 'tutor_replacement_reschedule_required',
            entityType: 'booking',
            entityId: booking.bookingRef,
            details: { originalTutorName, reason: input.reason, creditsPreserved: true },
        }),
    ]);

    return {
        outcome: 'Reschedule Required',
        replacementRecord,
    };
}

export async function submitTutorLeaveAndAutoReplace(input: {
    tutor: TutorRecord;
    date: string;
    timeSlot?: string;
    reason: string;
}): Promise<{ leave: TutorLeaveRecord; replacements: ReplacementHistoryRecord[] }> {
    const leaves = await leaveRepo.readAll();
    const bookings = await bookingRepo.readAll();

    const affectedBookings = bookings.filter(
        (b) =>
            isBookingOccupyingSlot(b.status) &&
            String(b.tutorId) === String(input.tutor.id) &&
            b.date === input.date &&
            (!input.timeSlot || b.time === input.timeSlot)
    );

    const leaveId = `lv_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const leaveRecord: TutorLeaveRecord = {
        id: leaveId,
        tutorId: String(input.tutor.id),
        tutorName: input.tutor.name,
        tutorEmail: input.tutor.email,
        date: input.date,
        ...(input.timeSlot ? { timeSlot: input.timeSlot } : {}),
        reason: input.reason,
        status: 'Approved',
        replacementsTriggered: affectedBookings.length,
        createdAt: new Date().toISOString(),
    };

    await leaveRepo.writeAll([leaveRecord, ...leaves]);

    const replacements: ReplacementHistoryRecord[] = [];
    for (const b of affectedBookings) {
        const res = await replaceTutorForBooking({
            bookingId: b.id,
            reason: `Tutor Leave / Unavailability: ${input.reason}`,
            actorEmail: input.tutor.email,
        });
        replacements.push(res.replacementRecord);
    }

    await logAuditEvent({
        actorEmail: input.tutor.email,
        actorRole: 'tutor',
        action: 'tutor_leave_submitted',
        entityType: 'tutor',
        entityId: String(input.tutor.id),
        details: {
            date: input.date,
            timeSlot: input.timeSlot ?? 'Full Day',
            replacementsTriggered: replacements.length,
        },
    });

    return { leave: leaveRecord, replacements };
}

export async function replaceAllUpcomingClassesForTutor(
    tutorId: string,
    reason: string,
    actorEmail: string
): Promise<ReplacementHistoryRecord[]> {
    const bookings = await bookingRepo.readAll();
    const affected = bookings.filter(
        (b) => isBookingOccupyingSlot(b.status) && String(b.tutorId) === String(tutorId)
    );
    const results: ReplacementHistoryRecord[] = [];
    for (const b of affected) {
        const res = await replaceTutorForBooking({
            bookingId: b.id,
            reason,
            actorEmail,
        });
        results.push(res.replacementRecord);
    }
    return results;
}
