import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth/authorize';
import { handleApiError, parseJsonBody } from '@/lib/errors';
import { runWithIdempotency } from '@/lib/resilience/idempotency';
import { createBooking, listBookings } from '@/lib/services/communicationService';
import { listPublicTutors } from '@/lib/services/tutorService';
import { validateCreateBooking } from '@/lib/validators/communicationValidator';

export async function GET() {
    try {
        await requireRole(['admin']);
        const bookings = await listBookings();
        return NextResponse.json(bookings);
    } catch (error) {
        return handleApiError(error, 'Failed to fetch bookings.');
    }
}

export async function POST(request: Request) {
    try {
        const payload = await parseJsonBody<Record<string, unknown>>(request);
        const input = validateCreateBooking(payload);
        const idempotencyKey =
            request.headers.get('Idempotency-Key') ??
            (typeof payload.idempotencyKey === 'string' ? payload.idempotencyKey : undefined);

        if (input.tutorId && !input.tutorName) {
            const tutors = await listPublicTutors();
            const match = tutors.find((t) => String(t.id) === input.tutorId);
            if (match) {
                input.tutorName = match.name;
            }
        }

        const result = await runWithIdempotency(
            idempotencyKey,
            'create_booking',
            input,
            async () => {
                const { booking, lead } = await createBooking(input, idempotencyKey);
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
