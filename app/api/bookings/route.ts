import { NextResponse } from 'next/server';
import { requireSession } from '@/lib/auth/authorize';
import { getServerSession } from '@/lib/auth/session';
import { handleApiError, parseJsonBody } from '@/lib/errors';
import { runWithIdempotency } from '@/lib/resilience/idempotency';
import {
    createBooking,
    listBookings,
    listBookingsForStudent,
    listBookingsForTutor,
    listBusySlotSummaries,
} from '@/lib/services/communicationService';
import { findTutorByEmail, listPublicTutors } from '@/lib/services/tutorService';
import { optionalTrimmedString } from '@/lib/validators/common';
import { validateCreateBooking } from '@/lib/validators/communicationValidator';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        if (searchParams.get('availability') === '1') {
            const session = await getServerSession();
            const busySlots = await listBusySlotSummaries();
            const myBookings =
                session?.role === 'student'
                    ? await listBookingsForStudent(session.email)
                    : [];
            const myBusySlots = myBookings
                .filter((b) => b.status === 'Confirmed' || b.status === 'Rescheduled')
                .map((b) => ({
                    date: b.date,
                    time: b.time,
                    bookingRef: b.bookingRef,
                }));

            return NextResponse.json({ busySlots, myBusySlots });
        }

        const session = await requireSession();
        if (session.role === 'admin') {
            const bookings = await listBookings();
            return NextResponse.json(bookings);
        }
        if (session.role === 'tutor') {
            const tutor = await findTutorByEmail(session.email);
            const bookings = tutor
                ? await listBookingsForTutor(String(tutor.id), tutor.name)
                : [];
            return NextResponse.json(bookings);
        }
        const bookings = await listBookingsForStudent(session.email);
        return NextResponse.json(bookings);
    } catch (error) {
        return handleApiError(error, 'Failed to fetch bookings.');
    }
}

export async function POST(request: Request) {
    try {
        const session = await getServerSession();
        const payload = await parseJsonBody<Record<string, unknown>>(request);

        // Allow logged-in students to omit name/email/phone defaults cleanly if needed
        const hydratedPayload: Record<string, unknown> = {
            ...payload,
            studentName: payload.studentName ?? session?.name,
            email: payload.email ?? session?.email,
            phone: payload.phone ?? '0000000000',
            submittedRole: payload.submittedRole ?? (session?.role === 'tutor' ? 'tutor' : 'student'),
            roleConfirmed: payload.roleConfirmed ?? true,
        };

        const input = validateCreateBooking(hydratedPayload);
        const preferredLanguage = optionalTrimmedString(payload.preferredLanguage, 'preferredLanguage', 60);
        const studentLevel = optionalTrimmedString(payload.studentLevel, 'studentLevel', 60);

        const idempotencyKey =
            request.headers.get('Idempotency-Key') ??
            (typeof payload.idempotencyKey === 'string' ? payload.idempotencyKey : undefined);

        if (input.tutorId && input.tutorId !== 'auto' && !input.tutorName) {
            const tutors = await listPublicTutors();
            const match = tutors.find(
                (t) =>
                    String(t.id) === input.tutorId ||
                    t.serialNumber?.toLowerCase() === input.tutorId!.toLowerCase() ||
                    t.name.toLowerCase() === input.tutorId!.toLowerCase()
            );
            if (match) {
                input.tutorId = String(match.id);
                input.tutorName = match.name;
            }
        }

        const result = await runWithIdempotency(
            idempotencyKey,
            'create_booking',
            { ...input, preferredLanguage, studentLevel },
            async () => {
                const { booking, lead } = await createBooking(
                    { ...input, preferredLanguage, studentLevel },
                    idempotencyKey
                );
                return {
                    statusCode: 201,
                    body: { success: true, booking, lead },
                };
            }
        );

        return NextResponse.json(result.body, { status: result.statusCode });
    } catch (error) {
        return handleApiError(error, 'Failed to create booking.');
    }
}
