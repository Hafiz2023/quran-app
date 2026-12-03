import { NextResponse } from 'next/server';
import { requireRole, requireSession } from '@/lib/auth/authorize';
import { handleApiError, parseJsonBody } from '@/lib/errors';
import {
    deleteBookRecord,
    getBookById,
    saveUploadedCoverImage,
    toggleBookFavorite,
    updateBookRecord,
} from '@/lib/services/bookService';

export async function GET(
    _request: Request,
    context: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await context.params;
        const book = await getBookById(id);
        return NextResponse.json({ book });
    } catch (error) {
        return handleApiError(error, 'Failed to load book.');
    }
}

export async function POST(
    request: Request,
    context: { params: Promise<{ id: string }> }
) {
    try {
        const session = await requireSession();
        const { id } = await context.params;
        const body = await parseJsonBody<Record<string, unknown>>(request).catch(
            () => ({} as Record<string, unknown>)
        );
        if (body.action === 'toggle_favorite' || Object.keys(body).length === 0) {
            const activity = await toggleBookFavorite(session.email, id);
            return NextResponse.json({ success: true, activity });
        }
        return NextResponse.json({ success: true });
    } catch (error) {
        return handleApiError(error, 'Failed to update favorite.');
    }
}

export async function PATCH(
    request: Request,
    context: { params: Promise<{ id: string }> }
) {
    try {
        const session = await requireRole(['admin']);
        const { id } = await context.params;
        const contentType = request.headers.get('content-type') ?? '';

        if (contentType.includes('multipart/form-data')) {
            const formData = await request.formData();
            const updates: Record<string, unknown> = {};
            const strField = (key: string) => {
                const val = formData.get(key);
                return typeof val === 'string' && val.trim() ? val.trim() : undefined;
            };

            const title = strField('title');
            const author = strField('author');
            const category = strField('category');
            const language = strField('language');
            const description = formData.get('description');
            const accessType = strField('accessType');
            const status = strField('status');
            const allowDownload = formData.get('allowDownload');
            const assignedCoursesRaw = formData.get('assignedCourses');
            const assignedPlansRaw = formData.get('assignedPlans');

            if (title) updates.title = title;
            if (author) updates.author = author;
            if (category) updates.category = category;
            if (language) updates.language = language;
            if (typeof description === 'string') updates.description = description.trim();
            if (accessType === 'Free' || accessType === 'Paid') updates.accessType = accessType;
            if (status === 'Active' || status === 'Inactive') updates.status = status;
            if (allowDownload !== null) updates.allowDownload = String(allowDownload) !== 'false';
            if (typeof assignedCoursesRaw === 'string') {
                updates.assignedCourses = assignedCoursesRaw.split(',').map((s) => s.trim()).filter(Boolean);
            }
            if (typeof assignedPlansRaw === 'string') {
                updates.assignedPlans = assignedPlansRaw.split(',').map((s) => s.trim()).filter(Boolean);
            }

            const coverFile = formData.get('coverFile');
            if (coverFile instanceof File && coverFile.size > 0) {
                const coverBuf = Buffer.from(await coverFile.arrayBuffer());
                updates.coverImage = await saveUploadedCoverImage(coverBuf, coverFile.name);
            } else {
                const coverUrl = strField('coverImageUrl');
                if (coverUrl) updates.coverImage = coverUrl;
            }

            let replacementPdf: { buffer: Buffer; fileName: string } | undefined;
            const pdfFile = formData.get('pdfFile');
            if (pdfFile instanceof File && pdfFile.size > 0) {
                replacementPdf = {
                    buffer: Buffer.from(await pdfFile.arrayBuffer()),
                    fileName: pdfFile.name,
                };
            }

            const book = await updateBookRecord(id, updates, replacementPdf, session.email);
            return NextResponse.json({ success: true, book });
        }

        const payload = await parseJsonBody<Record<string, unknown>>(request);
        const book = await updateBookRecord(id, payload as Parameters<typeof updateBookRecord>[1], undefined, session.email);
        return NextResponse.json({ success: true, book });
    } catch (error) {
        return handleApiError(error, 'Failed to update book.');
    }
}

export async function DELETE(
    _request: Request,
    context: { params: Promise<{ id: string }> }
) {
    try {
        const session = await requireRole(['admin']);
        const { id } = await context.params;
        await deleteBookRecord(id, session.email);
        return NextResponse.json({ success: true });
    } catch (error) {
        return handleApiError(error, 'Failed to delete book.');
    }
}
