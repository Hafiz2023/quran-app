import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth/authorize';
import { handleApiError, parseJsonBody } from '@/lib/errors';
import { updateLeadStatus } from '@/lib/services/leadService';
import { validateUpdateLead } from '@/lib/validators/leadValidator';

export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        await requireRole(['admin']);
        const { id } = await params;
        const payload = await parseJsonBody<Record<string, unknown>>(request);
        const input = validateUpdateLead(payload);
        const lead = await updateLeadStatus(id, input);
        return NextResponse.json({ success: true, lead });
    } catch (error) {
        return handleApiError(error, 'Failed to update lead.');
    }
}
