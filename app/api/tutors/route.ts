import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth/authorize';
import { handleApiError, parseJsonBody } from '@/lib/errors';
import { runWithIdempotency } from '@/lib/resilience/idempotency';
import {
    bulkUpdateTutors,
    createTutor,
    listTutors,
    listTutorsPaginated,
} from '@/lib/services/tutorService';
import {
    validateBulkTutorAction,
    validateCreateTutor,
} from '@/lib/validators/tutorValidator';

export async function GET(request: Request) {
    try {
        await requireRole(['admin']);
        const { searchParams } = new URL(request.url);
        if (searchParams.get('paginated') === '1') {
            const page = await listTutorsPaginated({
                cursor: searchParams.get('cursor'),
                limit: Number(searchParams.get('limit') ?? '25') || 25,
                status: searchParams.get('status') ?? 'All',
                search: searchParams.get('search') ?? '',
            });
            return NextResponse.json(page);
        }

        const tutors = await listTutors();
        return NextResponse.json(tutors);
    } catch (error) {
        return handleApiError(error, 'Failed to fetch tutors.');
    }
}

export async function POST(request: Request) {
    try {
        await requireRole(['admin']);
        const payload = await parseJsonBody<Record<string, unknown>>(request);
        const input = validateCreateTutor(payload);
        const idempotencyKey =
            request.headers.get('Idempotency-Key') ??
            (typeof payload.idempotencyKey === 'string' ? payload.idempotencyKey : undefined);

        const result = await runWithIdempotency(
            idempotencyKey,
            'create_tutor',
            { email: input.email, name: input.name },
            async () => {
                const { tutor, inviteDispatch } = await createTutor(input);
                return {
                    statusCode: 201,
                    body: { success: true, tutor, inviteDispatch },
                };
            }
        );

        return NextResponse.json(result.body, { status: result.statusCode });
    } catch (error) {
        return handleApiError(error, 'Failed to save tutor.');
    }
}

export async function PATCH(request: Request) {
    try {
        await requireRole(['admin']);
        const payload = await parseJsonBody<Record<string, unknown>>(request);
        const input = validateBulkTutorAction(payload);
        const result = await bulkUpdateTutors(input);
        return NextResponse.json({ success: true, ...result });
    } catch (error) {
        return handleApiError(error, 'Failed to apply bulk action on tutors.');
    }
}
