import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth/authorize';
import { handleApiError, parseJsonBody } from '@/lib/errors';
import {
    bulkUpdateStudents,
    createStudent,
    listStudents,
    listStudentsPaginated,
} from '@/lib/services/studentService';
import {
    validateBulkStudentAction,
    validateCreateStudent,
} from '@/lib/validators/studentValidator';

export async function GET(request: Request) {
    try {
        await requireRole(['admin']);
        const { searchParams } = new URL(request.url);
        if (searchParams.get('paginated') === '1') {
            const page = await listStudentsPaginated({
                cursor: searchParams.get('cursor'),
                limit: Number(searchParams.get('limit') ?? '25') || 25,
                course: searchParams.get('course') ?? 'All',
                feeStatus: searchParams.get('feeStatus') ?? 'All',
                search: searchParams.get('search') ?? '',
            });
            return NextResponse.json(page);
        }

        const students = await listStudents();
        return NextResponse.json(students);
    } catch (error) {
        return handleApiError(error, 'Failed to fetch students.');
    }
}

export async function POST(request: Request) {
    try {
        await requireRole(['admin']);
        const payload = await parseJsonBody<Record<string, unknown>>(request);
        const input = validateCreateStudent(payload);
        const student = await createStudent(input);
        return NextResponse.json({ success: true, student }, { status: 201 });
    } catch (error) {
        return handleApiError(error, 'Failed to save student.');
    }
}

export async function PATCH(request: Request) {
    try {
        await requireRole(['admin']);
        const payload = await parseJsonBody<Record<string, unknown>>(request);
        const input = validateBulkStudentAction(payload);
        const result = await bulkUpdateStudents(input);
        return NextResponse.json({ success: true, ...result });
    } catch (error) {
        return handleApiError(error, 'Failed to apply bulk action on students.');
    }
}
