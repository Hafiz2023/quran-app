import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth/authorize';
import { getServerSession } from '@/lib/auth/session';
import { BOOK_CATEGORIES } from '@/lib/constants/academy';
import { handleApiError, ValidationError } from '@/lib/errors';
import {
    canUserAccessBook,
    createBookRecord,
    getBookActivityForUser,
    listBooks,
    saveUploadedCoverImage,
} from '@/lib/services/bookService';

export async function GET(request: Request) {
    try {
        const session = await getServerSession();
        const url = new URL(request.url);
        const category = url.searchParams.get('category') ?? 'All';
        const search = url.searchParams.get('search') ?? '';
        const includeInactive = url.searchParams.get('all') === '1' && session?.role === 'admin';

        const books = await listBooks({ includeInactive, category, search });
        const activity = session ? await getBookActivityForUser(session.email) : null;

        const booksWithAccess = await Promise.all(
            books.map(async (book) => {
                if (!session) {
                    return {
                        ...book,
                        canAccess: book.accessType === 'Free',
                        accessReason: book.accessType === 'Free' ? undefined : 'Sign in with an active plan to access.',
                    };
                }
                const access = await canUserAccessBook({
                    book,
                    userEmail: session.email,
                    userRole: session.role,
                });
                return {
                    ...book,
                    canAccess: access.allowed,
                    accessReason: access.reason,
                };
            })
        );

        return NextResponse.json({
            books: booksWithAccess,
            categories: BOOK_CATEGORIES,
            favorites: activity?.favorites ?? [],
            recentBookIds: activity?.recentBookIds ?? [],
        });
    } catch (error) {
        return handleApiError(error, 'Failed to load PDF library.');
    }
}

export async function POST(request: Request) {
    try {
        const session = await requireRole(['admin']);
        const formData = await request.formData();

        const title = String(formData.get('title') ?? '').trim();
        const author = String(formData.get('author') ?? '').trim();
        const category = String(formData.get('category') ?? '').trim();
        const language = String(formData.get('language') ?? 'Arabic & English').trim();
        const description = String(formData.get('description') ?? '').trim();
        const accessType = String(formData.get('accessType') ?? 'Free') === 'Paid' ? 'Paid' : 'Free';
        const allowDownload = String(formData.get('allowDownload') ?? 'true') !== 'false';
        const status = String(formData.get('status') ?? 'Active') === 'Inactive' ? 'Inactive' : 'Active';
        const coverUrlText = String(formData.get('coverImageUrl') ?? '').trim();

        const assignedCoursesRaw = String(formData.get('assignedCourses') ?? '');
        const assignedPlansRaw = String(formData.get('assignedPlans') ?? '');
        const assignedCourses = assignedCoursesRaw
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
        const assignedPlans = assignedPlansRaw
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);

        if (title.length < 2 || author.length < 2 || !category) {
            throw new ValidationError('Book title, author, and category are required.');
        }

        const pdfFile = formData.get('pdfFile');
        if (!(pdfFile instanceof File) || pdfFile.size === 0) {
            throw new ValidationError('Please upload a valid PDF file.');
        }
        const pdfBuffer = Buffer.from(await pdfFile.arrayBuffer());

        let coverImage = coverUrlText || '/images/hero-quran-desk.jpg';
        const coverFile = formData.get('coverFile');
        if (coverFile instanceof File && coverFile.size > 0) {
            const coverBuf = Buffer.from(await coverFile.arrayBuffer());
            coverImage = await saveUploadedCoverImage(coverBuf, coverFile.name);
        }

        const book = await createBookRecord({
            title,
            author,
            category,
            language,
            description,
            coverImage,
            pdfBuffer,
            originalFileName: pdfFile.name,
            accessType,
            allowDownload,
            assignedCourses,
            assignedPlans,
            status,
            uploadedBy: session.email,
        });

        return NextResponse.json({ success: true, book }, { status: 201 });
    } catch (error) {
        return handleApiError(error, 'Failed to upload PDF book.');
    }
}
