import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth/authorize';
import { handleApiError, parseJsonBody } from '@/lib/errors';
import { createExam, listExams } from '@/lib/services/examinationService';
import { validateCreateExamInput } from '@/features/examinations/validators';

export async function GET() {
    try {
        await requireRole(['admin']);
        return NextResponse.json({ exams: await listExams() });
    } catch (error) {
        return handleApiError(error, 'Failed to load exams.');
    }
}

export async function POST(request: Request) {
    try {
        await requireRole(['admin']);
        const payload = await parseJsonBody<Record<string, unknown>>(request);
        const exam = await createExam(validateCreateExamInput(payload));
        return NextResponse.json({ success: true, exam }, { status: 201 });
    } catch (error) {
        return handleApiError(error, 'Failed to create exam.');
    }
}
