import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth/authorize';
import { handleApiError, parseJsonBody } from '@/lib/errors';
import { listEmailDlq } from '@/lib/resilience/dlq';
import { retryDlqEmail } from '@/lib/services/financeService';
import { requireTrimmedString } from '@/lib/validators/common';

export async function GET() {
    try {
        await requireRole(['admin']);
        const items = await listEmailDlq();
        return NextResponse.json(items);
    } catch (error) {
        return handleApiError(error, 'Failed to fetch DLQ records.');
    }
}

export async function POST(request: Request) {
    try {
        await requireRole(['admin']);
        const payload = await parseJsonBody<Record<string, unknown>>(request);
        const id = requireTrimmedString(payload.id, 'id', { min: 2, max: 80 });
        const result = await retryDlqEmail(id);
        return NextResponse.json({ success: true, ...result });
    } catch (error) {
        return handleApiError(error, 'Failed to retry DLQ email.');
    }
}
