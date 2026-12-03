import { NextResponse } from 'next/server';
import { requireSession } from '@/lib/auth/authorize';
import { PAYMENT_GATEWAYS } from '@/lib/constants/academy';
import { ForbiddenError, handleApiError, parseJsonBody } from '@/lib/errors';
import { listPayments, listPaymentsForStudent, submitPayment } from '@/lib/services/paymentService';
import { getPlatformSettings } from '@/lib/services/settingsService';
import { optionalEnumValue, optionalTrimmedString, requireTrimmedString } from '@/lib/validators/common';

export async function GET() {
    try {
        const session = await requireSession();
        const settings = await getPlatformSettings();

        if (session.role === 'admin') {
            const payments = await listPayments();
            return NextResponse.json({ payments, gateways: settings.gateways });
        }

        const payments = await listPaymentsForStudent(session.email);
        return NextResponse.json({ payments, gateways: settings.gateways });
    } catch (error) {
        return handleApiError(error, 'Failed to load payments.');
    }
}

export async function POST(request: Request) {
    try {
        const session = await requireSession();
        if (session.role !== 'student' && session.role !== 'admin') {
            throw new ForbiddenError('Only students or admins can submit plan payments.');
        }

        const payload = await parseJsonBody<Record<string, unknown>>(request);
        const planId = requireTrimmedString(payload.planId, 'planId', { min: 2, max: 80 });
        const gateway =
            optionalEnumValue(payload.gateway, PAYMENT_GATEWAYS, 'gateway') ?? 'Online Card';
        const course = optionalTrimmedString(payload.course, 'course', 80) ?? 'Quran Reading';
        const transactionRef = optionalTrimmedString(payload.transactionRef, 'transactionRef', 120);
        const senderAccount = optionalTrimmedString(payload.senderAccount, 'senderAccount', 120);
        const notes = optionalTrimmedString(payload.notes, 'notes', 300);

        const targetEmail =
            session.role === 'admin' && typeof payload.studentEmail === 'string' && payload.studentEmail.trim()
                ? payload.studentEmail.trim()
                : session.email;
        const targetName =
            session.role === 'admin' && typeof payload.studentName === 'string' && payload.studentName.trim()
                ? payload.studentName.trim()
                : session.name;

        const result = await submitPayment({
            studentEmail: targetEmail,
            studentName: targetName,
            planId,
            course,
            gateway,
            transactionRef,
            senderAccount,
            notes,
        });

        return NextResponse.json({ success: true, ...result }, { status: 201 });
    } catch (error) {
        return handleApiError(error, 'Failed to process payment.');
    }
}
