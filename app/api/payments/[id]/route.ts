import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth/authorize';
import { handleApiError, parseJsonBody, ValidationError } from '@/lib/errors';
import { verifyOrUpdatePayment } from '@/lib/services/paymentService';
import { optionalEnumValue, optionalTrimmedString } from '@/lib/validators/common';

export async function PATCH(
    request: Request,
    context: { params: Promise<{ id: string }> }
) {
    try {
        const session = await requireRole(['admin']);
        const { id } = await context.params;
        const payload = await parseJsonBody<Record<string, unknown>>(request);
        const action = optionalEnumValue(payload.action, ['confirm', 'reject', 'refund'] as const, 'action');
        if (!action) {
            throw new ValidationError('Action must be confirm, reject, or refund.');
        }
        const reason = optionalTrimmedString(payload.reason, 'reason', 300);

        const payment = await verifyOrUpdatePayment({
            paymentId: id,
            action,
            actorEmail: session.email,
            reason,
        });

        return NextResponse.json({ success: true, payment });
    } catch (error) {
        return handleApiError(error, 'Failed to update payment status.');
    }
}
