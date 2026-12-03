import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth/authorize';
import { handleApiError, parseJsonBody, ValidationError } from '@/lib/errors';
import { applyTutorDisciplineAction } from '@/lib/services/salaryService';
import { optionalEnumValue, optionalTrimmedString } from '@/lib/validators/common';

export async function POST(
    request: Request,
    context: { params: Promise<{ id: string }> }
) {
    try {
        const session = await requireRole(['admin']);
        const { id } = await context.params;
        const payload = await parseJsonBody<Record<string, unknown>>(request);
        const action = optionalEnumValue(
            payload.action,
            ['warn', 'suspend', 'block', 'reactivate'] as const,
            'action'
        );
        if (!action) {
            throw new ValidationError('Action must be warn, suspend, block, or reactivate.');
        }
        const note = optionalTrimmedString(payload.note, 'note', 300);

        const result = await applyTutorDisciplineAction({
            tutorId: id,
            action,
            note,
            actorEmail: session.email,
        });

        return NextResponse.json({ success: true, ...result });
    } catch (error) {
        return handleApiError(error, 'Failed to update tutor discipline status.');
    }
}
