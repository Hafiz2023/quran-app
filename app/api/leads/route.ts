import { NextResponse } from 'next/server';
import { getServerSession } from '@/lib/auth/session';
import { handleApiError, parseJsonBody, UnauthorizedError } from '@/lib/errors';
import { runWithIdempotency } from '@/lib/resilience/idempotency';
import { createLead, listLeadsForUser, listLeadsPaginated } from '@/lib/services/leadService';
import { listPublicTutors } from '@/lib/services/tutorService';
import { validateCreateLead } from '@/lib/validators/leadValidator';

export async function GET(request: Request) {
    try {
        const session = await getServerSession();
        if (!session) {
            throw new UnauthorizedError('Authentication required to view leads.');
        }

        const { searchParams } = new URL(request.url);
        if (session.role !== 'admin') {
            const ownLeads = await listLeadsForUser(session.email);
            return NextResponse.json({
                items: ownLeads,
                nextCursor: null,
                hasMore: false,
                totalCount: ownLeads.length,
            });
        }

        const cursor = searchParams.get('cursor');
        const limit = Number(searchParams.get('limit') ?? '20') || 20;
        const role = searchParams.get('role') ?? 'All';
        const status = searchParams.get('status') ?? 'All';
        const search = searchParams.get('search') ?? '';

        const page = await listLeadsPaginated({ cursor, limit, role, status, search });
        return NextResponse.json(page);
    } catch (error) {
        return handleApiError(error, 'Failed to fetch leads.');
    }
}

export async function POST(request: Request) {
    try {
        const payload = await parseJsonBody<Record<string, unknown>>(request);
        const input = validateCreateLead(payload);
        const idempotencyKey =
            request.headers.get('Idempotency-Key') ??
            (typeof payload.idempotencyKey === 'string' ? payload.idempotencyKey : undefined);

        if (input.selectedTutorId && !input.selectedTutorName) {
            const tutors = await listPublicTutors();
            const match = tutors.find((t) => String(t.id) === input.selectedTutorId);
            if (match) {
                input.selectedTutorName = match.name;
            }
        }

        const result = await runWithIdempotency(
            idempotencyKey,
            'create_lead',
            input,
            async () => {
                const { lead, emailDispatch } = await createLead(input, { idempotencyKey });
                return {
                    statusCode: 201,
                    body: {
                        success: true,
                        lead,
                        emailDispatch,
                    },
                };
            }
        );

        return NextResponse.json(result.body, { status: result.statusCode });
    } catch (error) {
        return handleApiError(error, 'Failed to submit lead.');
    }
}
