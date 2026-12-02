import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth/authorize';
import { handleApiError, parseJsonBody } from '@/lib/errors';
import {
    deleteStudent,
    getStudentById,
    updateStudent,
} from '@/lib/services/studentService';
import { validateUpdateStudent } from '@/lib/validators/studentValidator';

export async function GET(
    _request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        await requireRole(['admin']);
        const { id } = await params;
        const student = await getStudentById(id);
        return NextResponse.json(student);
    } catch (error) {
        return handleApiError(error, 'Failed to fetch student.');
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
        const updates = validateUpdateStudent(payload);
        const student = await updateStudent(id, updates);
        return NextResponse.json({ success: true, student });
    } catch (error) {
        return handleApiError(error, 'Failed to update student.');
    }
}

export async function DELETE(
    _request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        await requireRole(['admin']);
        const { id } = await params;
        await deleteStudent(id);
        return NextResponse.json({ success: true });
    } catch (error) {
        return handleApiError(error, 'Failed to delete student.');
    }
}
