import { NextResponse } from 'next/server';
import { requireRole, requireSession } from '@/lib/auth/authorize';
import { ForbiddenError, handleApiError, parseJsonBody, ValidationError } from '@/lib/errors';
import {
    applyTutorDeduction,
    generateTutorPayout,
    getSalaryOverview,
    markPayoutPaid,
} from '@/lib/services/salaryService';
import { updateTutor } from '@/lib/services/tutorService';
import {
    optionalEnumValue,
    optionalFiniteNumber,
    optionalTrimmedString,
    requireTrimmedString,
} from '@/lib/validators/common';

export async function GET() {
    try {
        const session = await requireSession();
        if (session.role === 'admin') {
            const overview = await getSalaryOverview();
            return NextResponse.json(overview);
        }
        if (session.role === 'tutor') {
            const overview = await getSalaryOverview(session.email);
            return NextResponse.json(overview);
        }
        throw new ForbiddenError('Restricted to tutors and admins.');
    } catch (error) {
        return handleApiError(error, 'Failed to load salary overview.');
    }
}

export async function POST(request: Request) {
    try {
        const session = await requireRole(['admin']);
        const payload = await parseJsonBody<Record<string, unknown>>(request);
        const action = optionalEnumValue(
            payload.action,
            ['deduction', 'generate_payout', 'mark_paid', 'configure_rate'] as const,
            'action'
        );
        if (!action) {
            throw new ValidationError('Valid salary action is required.');
        }

        if (action === 'deduction') {
            const tutorId = requireTrimmedString(String(payload.tutorId ?? ''), 'tutorId', { min: 1, max: 60 });
            const amount = optionalFiniteNumber(payload.amount, 'amount', { min: 1, max: 5000 });
            if (amount === undefined) {
                throw new ValidationError('Deduction amount is required.');
            }
            const reason = requireTrimmedString(payload.reason, 'reason', { min: 3, max: 300 });
            const bookingRef = optionalTrimmedString(payload.bookingRef, 'bookingRef', 40);
            const record = await applyTutorDeduction({
                tutorId,
                amount,
                reason,
                bookingRef,
                actorEmail: session.email,
            });
            return NextResponse.json({ success: true, deduction: record }, { status: 201 });
        }

        if (action === 'generate_payout') {
            const tutorId = requireTrimmedString(String(payload.tutorId ?? ''), 'tutorId', { min: 1, max: 60 });
            const periodType = optionalEnumValue(payload.periodType, ['Weekly', 'Monthly'] as const, 'periodType') ?? 'Monthly';
            const markPaid = payload.markPaid === true;
            const payout = await generateTutorPayout({
                tutorId,
                periodType,
                markPaid,
                actorEmail: session.email,
            });
            return NextResponse.json({ success: true, payout }, { status: 201 });
        }

        if (action === 'mark_paid') {
            const payoutId = requireTrimmedString(payload.payoutId, 'payoutId', { min: 2, max: 80 });
            const payout = await markPayoutPaid(payoutId, session.email);
            return NextResponse.json({ success: true, payout });
        }

        // configure_rate
        const tutorId = requireTrimmedString(String(payload.tutorId ?? ''), 'tutorId', { min: 1, max: 60 });
        const rateMode = optionalEnumValue(payload.rateMode, ['hourly', 'per_class'] as const, 'rateMode');
        const hourlyRate = optionalFiniteNumber(payload.hourlyRate, 'hourlyRate', { min: 1, max: 500 });
        const perClassRate = optionalFiniteNumber(payload.perClassRate, 'perClassRate', { min: 1, max: 500 });

        const tutor = await updateTutor(tutorId, {
            ...(rateMode ? { rateMode } : {}),
            ...(hourlyRate !== undefined ? { hourlyRate } : {}),
            ...(perClassRate !== undefined ? { perClassRate } : {}),
        });
        return NextResponse.json({ success: true, tutor });
    } catch (error) {
        return handleApiError(error, 'Failed to process salary action.');
    }
}
