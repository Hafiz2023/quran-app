import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth/authorize';
import { handleApiError, parseJsonBody } from '@/lib/errors';
import { runWithIdempotency } from '@/lib/resilience/idempotency';
import { createMessage, listMessages } from '@/lib/services/communicationService';
import { validateCreateMessage } from '@/lib/validators/communicationValidator';

export async function GET() {
    try {
        await requireRole(['admin']);
        const messages = await listMessages();
        return NextResponse.json(messages);
    } catch (error) {
        return handleApiError(error, 'Failed to fetch messages.');
    }
}

export async function POST(request: Request) {
    try {
        const payload = await parseJsonBody<Record<string, unknown>>(request);
        const input = validateCreateMessage(payload);
        const idempotencyKey =
            request.headers.get('Idempotency-Key') ??
            (typeof payload.idempotencyKey === 'string' ? payload.idempotencyKey : undefined);

        const result = await runWithIdempotency(
            idempotencyKey,
            'create_message',
            input,
            async () => {
                const messages = await createMessage(input);
                return {
                    statusCode: 201,
                    body: { success: true, count: messages.length },
                };
            }
        );

        return NextResponse.json(result.body, { status: result.statusCode });
    } catch (error) {
        return handleApiError(error, 'Failed to save message.');
    }
}
