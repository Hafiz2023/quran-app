import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth/authorize';
import { handleApiError } from '@/lib/errors';
import { runWithIdempotency } from '@/lib/resilience/idempotency';
import { inviteTutorViaBrevo } from '@/lib/services/tutorService';

export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        await requireRole(['admin']);
        const { id } = await params;
        const idempotencyKey =
            request.headers.get('Idempotency-Key') ?? `invite-${id}-${new Date().toISOString().slice(0, 13)}`;

        const result = await runWithIdempotency(
            idempotencyKey,
            'tutor_invite',
            { id },
            async () => {
                const { tutor, dispatch } = await inviteTutorViaBrevo(id, idempotencyKey);
                return {
                    statusCode: 200,
                    body: {
                        success: true,
                        tutor,
                        dispatch,
                    },
                };
            }
        );

        return NextResponse.json(result.body, { status: result.statusCode });
    } catch (error) {
        return handleApiError(error, 'Failed to send tutor invitation.');
    }
}
