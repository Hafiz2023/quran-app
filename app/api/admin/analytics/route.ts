import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth/authorize';
import { handleApiError, parseJsonBody, ValidationError } from '@/lib/errors';
import { getAdminMasterAnalytics, type AnalyticsRange } from '@/lib/services/analyticsService';
import { getAdminFinanceOverview } from '@/lib/services/financeService';
import { updateStudent } from '@/lib/services/studentService';
import { logTutorHours, updateTutor } from '@/lib/services/tutorService';
import { optionalEnumValue, optionalFiniteNumber, requireTrimmedString } from '@/lib/validators/common';
import { FEE_STATUSES } from '@/lib/validators/studentValidator';

export async function GET(request: Request) {
    try {
        await requireRole(['admin']);
        const url = new URL(request.url);
        const rawRange = url.searchParams.get('range') ?? 'all';
        const range: AnalyticsRange = (['7d', '30d', '90d', '1y', 'all'] as const).includes(
            rawRange as AnalyticsRange
        )
            ? (rawRange as AnalyticsRange)
            : 'all';

        const [overview, master] = await Promise.all([
            getAdminFinanceOverview(),
            getAdminMasterAnalytics(range),
        ]);

        return NextResponse.json({
            ...overview,
            master,
        });
    } catch (error) {
        return handleApiError(error, 'Failed to load admin analytics.');
    }
}

export async function PATCH(request: Request) {
    try {
        await requireRole(['admin']);
        const payload = await parseJsonBody<Record<string, unknown>>(request);
        const type = requireTrimmedString(payload.type, 'type', { min: 3, max: 40 });

        if (type === 'student_fee') {
            const studentId = requireTrimmedString(String(payload.studentId ?? ''), 'studentId', { min: 1, max: 60 });
            const feeStatus = optionalEnumValue(payload.feeStatus, FEE_STATUSES, 'feeStatus');
            const feeAmount = optionalFiniteNumber(payload.feeAmount, 'feeAmount', { min: 0, max: 10000 });
            if (!feeStatus && feeAmount === undefined) {
                throw new ValidationError('Provide feeStatus or feeAmount to update.');
            }
            const student = await updateStudent(studentId, {
                ...(feeStatus ? { feeStatus } : {}),
                ...(feeAmount !== undefined ? { feeAmount } : {}),
            });
            return NextResponse.json({ success: true, student });
        }

        if (type === 'tutor_payout') {
            const tutorId = requireTrimmedString(String(payload.tutorId ?? ''), 'tutorId', { min: 1, max: 60 });
            const addHours = optionalFiniteNumber(payload.addHours, 'addHours', { min: 0.25, max: 200 });
            const hourlyRate = optionalFiniteNumber(payload.hourlyRate, 'hourlyRate', { min: 1, max: 500 });

            if (addHours === undefined && hourlyRate === undefined) {
                throw new ValidationError('Provide addHours or hourlyRate to update.');
            }

            let tutor = hourlyRate !== undefined ? await updateTutor(tutorId, { hourlyRate }) : undefined;
            if (addHours !== undefined) {
                tutor = await logTutorHours(tutorId, addHours);
            }
            return NextResponse.json({ success: true, tutor });
        }

        throw new ValidationError('Unsupported analytics update type.');
    } catch (error) {
        return handleApiError(error, 'Failed to update finance record.');
    }
}
