import { NextResponse } from 'next/server';
import { requireSession } from '@/lib/auth/authorize';
import { ForbiddenError, handleApiError, parseJsonBody, ValidationError } from '@/lib/errors';
import {
    cancelBookingByActor,
    markBookingAttendance,
    rescheduleBookingByActor,
    updateBookingCallDetails,
} from '@/lib/services/communicationService';
import { replaceTutorForBooking } from '@/lib/services/replacementService';
import { getClassJoinHref } from '@/lib/utils/classJoinLink';
import {
    optionalEnumValue,
    optionalFiniteNumber,
    optionalTrimmedString,
    requireTrimmedString,
} from '@/lib/validators/common';

export async function PATCH(
    request: Request,
    context: { params: Promise<{ id: string }> }
) {
    try {
        const session = await requireSession();
        const { id } = await context.params;
        const bookingId = Number(id);
        if (!Number.isFinite(bookingId)) {
            throw new ValidationError('Invalid booking ID.');
        }

        const payload = await parseJsonBody<Record<string, unknown>>(request);
        const action = optionalEnumValue(
            payload.action,
            ['cancel', 'reschedule', 'attendance', 'replace', 'join'] as const,
            'action'
        );
        if (!action) {
            throw new ValidationError('Action must be cancel, reschedule, attendance, replace, or join.');
        }

        if (action === 'join') {
            if (session.role !== 'admin') {
                throw new ForbiddenError('Only admins can set class joining details.');
            }
            const callPlatform = optionalEnumValue(
                payload.callPlatform,
                ['Zoom', 'Google Meet', 'Microsoft Teams', 'Qutor Classroom', 'Phone / WhatsApp'] as const,
                'callPlatform'
            );
            if (!callPlatform) {
                throw new ValidationError('A valid call platform is required.');
            }
            const callLink = optionalTrimmedString(payload.callLink, 'callLink', 500);
            if (callLink && !getClassJoinHref(callPlatform, callLink)) {
                throw new ValidationError('Enter an http(s) meeting URL or a valid phone number.');
            }
            const booking = await updateBookingCallDetails({
                bookingId,
                callPlatform,
                callLink,
                actorEmail: session.email,
            });
            return NextResponse.json({ success: true, booking });
        }

        if (action === 'cancel') {
            const reason = optionalTrimmedString(payload.reason, 'reason', 300);
            const booking = await cancelBookingByActor({
                bookingId,
                actorEmail: session.email,
                actorRole: session.role,
                reason,
            });
            return NextResponse.json({ success: true, booking });
        }

        if (action === 'reschedule') {
            const newDate = requireTrimmedString(payload.newDate, 'newDate', { min: 4, max: 40 });
            const newTime = requireTrimmedString(payload.newTime, 'newTime', { min: 2, max: 40 });
            const newTutorId = optionalTrimmedString(payload.newTutorId, 'newTutorId', 60);
            const booking = await rescheduleBookingByActor({
                bookingId,
                newDate,
                newTime,
                newTutorId,
                actorEmail: session.email,
                actorRole: session.role,
            });
            return NextResponse.json({ success: true, booking });
        }

        if (action === 'attendance') {
            if (session.role !== 'tutor' && session.role !== 'admin') {
                throw new ForbiddenError('Only tutors or admins can mark class attendance.');
            }
            const status = optionalEnumValue(
                payload.status,
                ['Completed', 'Student Absent', 'Tutor Absent', 'Cancelled'] as const,
                'status'
            );
            if (!status) {
                throw new ValidationError('Valid attendance status is required.');
            }
            const lessonNotes = optionalTrimmedString(payload.lessonNotes, 'lessonNotes', 500);
            const progressLabel = optionalTrimmedString(payload.progressLabel, 'progressLabel', 120);
            const progressPercent = optionalFiniteNumber(payload.progressPercent, 'progressPercent', {
                min: 0,
                max: 100,
            });

            const booking = await markBookingAttendance({
                bookingId,
                status,
                actorEmail: session.email,
                actorRole: session.role,
                lessonNotes,
                progressLabel,
                progressPercent,
            });
            return NextResponse.json({ success: true, booking });
        }

        // Smart Tutor Replacement (admin or tutor reporting unavailability)
        if (session.role !== 'admin' && session.role !== 'tutor') {
            throw new ForbiddenError('Only tutors or admins can trigger tutor replacement.');
        }
        const reason =
            optionalTrimmedString(payload.reason, 'reason', 300) ??
            'Tutor unavailable — smart replacement triggered';
        const result = await replaceTutorForBooking({
            bookingId,
            reason,
            actorEmail: session.email,
        });
        return NextResponse.json({ success: true, ...result });
    } catch (error) {
        return handleApiError(error, 'Failed to update booking.');
    }
}
