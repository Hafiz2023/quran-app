import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth/authorize';
import { handleApiError, parseJsonBody, ValidationError } from '@/lib/errors';
import { resolveSalaryDispute, submitSalaryDispute } from '@/lib/services/salaryService';
import { optionalEnumValue, optionalTrimmedString, requireTrimmedString } from '@/lib/validators/common';

export async function POST(request: Request) {
    try {
        const session = await requireRole(['tutor']);
        const payload = await parseJsonBody<Record<string, unknown>>(request);
        const disputeType =
            optionalEnumValue(
                payload.disputeType,
                ['Attendance', 'Salary Deduction', 'Hours Calculation'] as const,
                'disputeType'
            ) ?? 'Salary Deduction';
        const referenceId = optionalTrimmedString(payload.referenceId, 'referenceId', 80);
        const reason = requireTrimmedString(payload.reason, 'reason', { min: 5, max: 500 });

        const dispute = await submitSalaryDispute({
            tutorEmail: session.email,
            disputeType,
            referenceId,
            reason,
        });

        return NextResponse.json({ success: true, dispute }, { status: 201 });
    } catch (error) {
        return handleApiError(error, 'Failed to submit salary dispute.');
    }
}

export async function PATCH(request: Request) {
    try {
        const session = await requireRole(['admin']);
        const payload = await parseJsonBody<Record<string, unknown>>(request);
        const disputeId = requireTrimmedString(payload.disputeId, 'disputeId', { min: 2, max: 80 });
        const decision = optionalEnumValue(payload.decision, ['Approved', 'Rejected'] as const, 'decision');
        if (!decision) {
            throw new ValidationError('Decision must be Approved or Rejected.');
        }
        const adminNotes = optionalTrimmedString(payload.adminNotes, 'adminNotes', 400);

        const dispute = await resolveSalaryDispute({
            disputeId,
            decision,
            adminNotes,
            actorEmail: session.email,
        });

        return NextResponse.json({ success: true, dispute });
    } catch (error) {
        return handleApiError(error, 'Failed to resolve dispute.');
    }
}
