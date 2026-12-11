import { NextResponse } from 'next/server';
import { requireSession } from '@/lib/auth/authorize';
import { handleApiError } from '@/lib/errors';
import { readBookPdfFile } from '@/lib/services/bookService';

export async function GET(
    request: Request,
    context: { params: Promise<{ id: string }> }
) {
    try {
        const session = await requireSession();
        const { id } = await context.params;
        const url = new URL(request.url);
        const mode = url.searchParams.get('mode') === 'download' ? 'download' : 'preview';

        const { buffer, book } = await readBookPdfFile({
            bookId: id,
            userEmail: session.email,
            userRole: session.role,
            mode,
        });

        const disposition =
            mode === 'download'
                ? `attachment; filename="${book.fileName}"`
                : `inline; filename="${book.fileName}"`;

        return new NextResponse(new Uint8Array(buffer), {
            status: 200,
            headers: {
                'Content-Type': mode === 'download' ? 'application/octet-stream' : 'application/pdf',
                'Content-Disposition': disposition,
                'X-Content-Type-Options': 'nosniff',
                'Cache-Control': 'private, no-store',
            },
        });
    } catch (error) {
        return handleApiError(error, 'Failed to stream PDF book.');
    }
}
