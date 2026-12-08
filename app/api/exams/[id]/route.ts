import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth/authorize';
import { handleApiError, parseJsonBody } from '@/lib/errors';
import { deleteExam, updateExam } from '@/lib/services/examinationService';
import { validateUpdateExamInput } from '@/features/examinations/validators';

interface RouteContext {
    params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, { params }: RouteContext) {
    try {
        await requireRole(['admin']);
        const { id } = await params;
        const payload = await parseJsonBody<Record<string, unknown>>(request);
        const exam = await updateExam(id, validateUpdateExamInput(payload));
        return NextResponse.json({ success: true, exam });
    } catch (error) {
        return handleApiError(error, 'Failed to update exam.');
    }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
    try {
        await requireRole(['admin']);
        const { id } = await params;
        await deleteExam(id);
        return NextResponse.json({ success: true });
    } catch (error) {
        return handleApiError(error, 'Failed to delete exam.');
    }
}
