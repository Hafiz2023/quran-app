import { NextResponse } from 'next/server';
import { requireRole, requireSession } from '@/lib/auth/authorize';
import { ForbiddenError, handleApiError, NotFoundError, parseJsonBody } from '@/lib/errors';
import { listTutorLeaves, submitTutorLeaveAndAutoReplace } from '@/lib/services/replacementService';
import { findTutorByEmail } from '@/lib/services/tutorService';
import { optionalTrimmedString, requireTrimmedString } from '@/lib/validators/common';

export async function GET() {
    try {
        const session = await requireSession();
        if (session.role === 'admin') {
            const leaves = await listTutorLeaves();
            return NextResponse.json({ leaves });
        }
        if (session.role === 'tutor') {
            const leaves = await listTutorLeaves(session.email);
            return NextResponse.json({ leaves });
        }
        throw new ForbiddenError('Restricted to tutors and admins.');
    } catch (error) {
        return handleApiError(error, 'Failed to load leave requests.');
    }
}

export async function POST(request: Request) {
    try {
        const session = await requireRole(['tutor']);
        const tutor = await findTutorByEmail(session.email);
        if (!tutor) {
            throw new NotFoundError('Tutor profile not found.');
        }
        const payload = await parseJsonBody<Record<string, unknown>>(request);
        const date = requireTrimmedString(payload.date, 'date', { min: 4, max: 40 });
        const timeSlot = optionalTrimmedString(payload.timeSlot, 'timeSlot', 40);
        const reason = requireTrimmedString(payload.reason, 'reason', { min: 3, max: 400 });

        const result = await submitTutorLeaveAndAutoReplace({
            tutor,
            date,
            timeSlot,
            reason,
        });

        return NextResponse.json({ success: true, ...result }, { status: 201 });
    } catch (error) {
        return handleApiError(error, 'Failed to submit leave request.');
    }
}
