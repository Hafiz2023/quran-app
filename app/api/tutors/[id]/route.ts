import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth/authorize';
import { handleApiError, parseJsonBody } from '@/lib/errors';
import {
    deleteTutor,
    getTutorById,
    updateTutor,
} from '@/lib/services/tutorService';
import { validateUpdateTutor } from '@/lib/validators/tutorValidator';

export async function GET(
    _request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        await requireRole(['admin']);
        const { id } = await params;
        const tutor = await getTutorById(id);
        return NextResponse.json(tutor);
    } catch (error) {
        return handleApiError(error, 'Failed to fetch tutor.');
    }
}

export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        await requireRole(['admin']);
        const { id } = await params;
        const payload = await parseJsonBody<Record<string, unknown>>(request);
        const updates = validateUpdateTutor(payload);
        const tutor = await updateTutor(id, updates);
        return NextResponse.json({ success: true, tutor });
    } catch (error) {
        return handleApiError(error, 'Failed to update tutor.');
    }
}

export async function DELETE(
    _request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        await requireRole(['admin']);
        const { id } = await params;
        await deleteTutor(id);
        return NextResponse.json({ success: true });
    } catch (error) {
        return handleApiError(error, 'Failed to delete tutor.');
    }
}
