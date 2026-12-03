import { promises as fs } from 'fs';
import path from 'path';
import type { BookCategory } from '@/lib/constants/academy';
import { ForbiddenError, NotFoundError } from '@/lib/errors';
import { JsonRepository } from '@/lib/repositories/jsonRepository';
import { logAuditEvent } from './auditService';
import { generateNextSerial } from './serialHelper';
import { findStudentByEmail } from './studentService';
import { getActiveSubscriptionForStudent } from './subscriptionService';
import {
    STORAGE_BOOKS_DIR,
    STORAGE_COVERS_DIR,
    storeCoverImageFile,
    storeProtectedPdfFile,
    validatePdfUpload,
} from './uploadService';

export interface BookRecord {
    id: string;
    serialNumber: string;
    title: string;
    author: string;
    category: BookCategory | string;
    language: string;
    description: string;
    coverImage: string;
    fileName: string;
    storageFile: string;
    fileSizeBytes: number;
    accessType: 'Free' | 'Paid';
    allowDownload: boolean;
    assignedCourses: string[];
    assignedPlans: string[];
    status: 'Active' | 'Inactive';
    viewsCount: number;
    downloadsCount: number;
    uploadedBy: string;
    uploadedAt: string;
    updatedAt: string;
}

export interface BookUserActivity {
    id: string;
    userEmail: string;
    favorites: string[];
    recentBookIds: string[];
    updatedAt: string;
}

const bookRepo = new JsonRepository<BookRecord>('books.json');
const activityRepo = new JsonRepository<BookUserActivity>('book_activity.json');

function escapePdfText(input: string): string {
    return input.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

/**
 * Generates a valid, self-contained PDF 1.4 document buffer for starter Islamic library books
 * so previewing and downloading work immediately out-of-the-box without external files.
 */
export function buildValidPdfBuffer(input: {
    title: string;
    author: string;
    category: string;
    language: string;
    description: string;
    excerptLines: string[];
}): Buffer {
    const lines = [
        `QUTOR ISLAMIC DIGITAL LIBRARY`,
        `Title: ${input.title}`,
        `Author: ${input.author}`,
        `Category: ${input.category} | Language: ${input.language}`,
        `------------------------------------------------------------------------`,
        input.description,
        ``,
        ...input.excerptLines,
        ``,
        `Published for authorized students of Qutor Online Quran Academy.`,
    ];

    const textOps = lines
        .map((line, i) => {
            const y = 740 - i * 24;
            const fontSize = i === 0 ? 15 : i === 1 ? 13 : 10;
            return `BT /F1 ${fontSize} Tf 54 ${y} Td (${escapePdfText(line.slice(0, 92))}) Tj ET`;
        })
        .join('\n');

    const streamContent = `${textOps}\n`;
    const objects: string[] = [
        '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
        '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
        '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n',
        `4 0 obj\n<< /Length ${Buffer.byteLength(streamContent, 'utf8')} >>\nstream\n${streamContent}endstream\nendobj\n`,
        '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    ];

    let pdf = '%PDF-1.4\n';
    const offsets: number[] = [0];
    for (const obj of objects) {
        offsets.push(Buffer.byteLength(pdf, 'utf8'));
        pdf += obj;
    }

    const xrefStart = Buffer.byteLength(pdf, 'utf8');
    pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
    for (let i = 1; i <= objects.length; i += 1) {
        pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
    }
    pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;
    return Buffer.from(pdf, 'utf8');
}

const SEED_BOOKS: Array<
    Omit<BookRecord, 'fileSizeBytes'> & { excerptLines: string[] }
> = [
    {
        id: 'bk_noorani_qaida',
        serialNumber: 'BK-0001',
        title: 'Noorani Qaida (Color-Coded Tajweed Edition)',
        author: 'Maulana Noor Muhammad Ludhianvi',
        category: 'Noorani Qaida',
        language: 'Arabic & English',
        description:
            'Step-by-step foundational primer covering Mufradaat, Murakkabaat, Harakaat, Tanween, Sukoon, and Tashdeed.',
        coverImage: '/images/course-arabic.jpg',
        fileName: 'noorani-qaida-color-coded.pdf',
        storageFile: 'noorani-qaida-color-coded.pdf',
        accessType: 'Free',
        allowDownload: true,
        assignedCourses: ['Noorani Qaida', 'Quran Reading'],
        assignedPlans: [],
        status: 'Active',
        viewsCount: 142,
        downloadsCount: 89,
        uploadedBy: 'admin@qutor.com',
        uploadedAt: '2026-01-10T08:00:00.000Z',
        updatedAt: '2026-01-10T08:00:00.000Z',
        excerptLines: [
            'Lesson 1: Huroof-e-Mufradaat (Single Arabic Letters) - Alif, Baa, Taa, Thaa, Jeem...',
            'Lesson 2: Huroof-e-Murakkabaat (Compound Letters) and Makharij points.',
            'Lesson 3: Harakaat (Fatha, Kasra, Damma) & Tanween pronunciation rules.',
            'Lesson 4: Maddah Letters, Leen Letters, and Sukoon / Jazm drills.',
        ],
    },
    {
        id: 'bk_tajweed_rules',
        serialNumber: 'BK-0002',
        title: 'Tajweed Rules of the Quran (Makharij & Sifaat)',
        author: 'Dr. Kareema Carol Czerepinski',
        category: 'Tajweed Books',
        language: 'English & Arabic',
        description:
            'Comprehensive manual explaining articulation points, Noon Sakinah, Meem Sakinah, Qalqalah, and Madd.',
        coverImage: '/images/hero-quran-desk.jpg',
        fileName: 'tajweed-rules-makharij.pdf',
        storageFile: 'tajweed-rules-makharij.pdf',
        accessType: 'Free',
        allowDownload: true,
        assignedCourses: ['Tajweed', 'Quran Reading'],
        assignedPlans: [],
        status: 'Active',
        viewsCount: 98,
        downloadsCount: 64,
        uploadedBy: 'admin@qutor.com',
        uploadedAt: '2026-01-15T08:00:00.000Z',
        updatedAt: '2026-01-15T08:00:00.000Z',
        excerptLines: [
            'Chapter 1: Al-Makharij (17 Articulation Points across Al-Jawf, Al-Halq, Al-Lisan).',
            'Chapter 2: Ahkam Noon Sakinah & Tanween (Izhar, Idgham, Iqlab, Ikhfa).',
            'Chapter 3: Ahkam Meem Sakinah & Ghunnah timings.',
            'Chapter 4: Rules of Madd (Natural 2 counts vs Secondary 4-6 counts).',
        ],
    },
    {
        id: 'bk_holy_quran_15_line',
        serialNumber: 'BK-0003',
        title: 'Holy Quran — 15-Line Hifz Mushaf (Juz Amma)',
        author: 'King Fahd Complex Print Standard',
        category: 'Holy Quran / Quran Pak',
        language: 'Arabic',
        description:
            'Clear 15-line Uthmani script Juz Amma edition designed for Nazra reading and Hifz-ul-Quran students.',
        coverImage: '/images/course-hifz.jpg',
        fileName: 'holy-quran-juz-amma.pdf',
        storageFile: 'holy-quran-juz-amma.pdf',
        accessType: 'Free',
        allowDownload: true,
        assignedCourses: ['Hifz-ul-Quran', 'Quran Reading'],
        assignedPlans: [],
        status: 'Active',
        viewsCount: 215,
        downloadsCount: 150,
        uploadedBy: 'admin@qutor.com',
        uploadedAt: '2026-01-20T08:00:00.000Z',
        updatedAt: '2026-01-20T08:00:00.000Z',
        excerptLines: [
            'Surah Al-Fatihah (1:1-7) - Bismillahir Rahmanir Rahim.',
            'Juz 30 Index: An-Naba (78) through An-Nas (114) - 37 Surahs.',
            'Hifz Revision Schedule: Daily Sabaq, Sabqi (last 7 days), and Manzil.',
        ],
    },
    {
        id: 'bk_hifz_companion',
        serialNumber: 'BK-0004',
        title: 'Hifz-ul-Quran Memorization Planner & Mutashabihat Guide',
        author: 'Qari Ibrahim Al-Madani',
        category: 'Hifz-ul-Quran Books',
        language: 'English & Arabic',
        description:
            'Structured Hifz memorization tracker, similar-verse (Mutashabihat) notes, and retention checkpoints.',
        coverImage: '/images/course-hifz.jpg',
        fileName: 'hifz-companion-guide.pdf',
        storageFile: 'hifz-companion-guide.pdf',
        accessType: 'Paid',
        allowDownload: false,
        assignedCourses: ['Hifz-ul-Quran'],
        assignedPlans: ['Monthly Hifz Intensive', 'Yearly Scholar', 'Monthly Standard'],
        status: 'Active',
        viewsCount: 64,
        downloadsCount: 18,
        uploadedBy: 'admin@qutor.com',
        uploadedAt: '2026-02-01T08:00:00.000Z',
        updatedAt: '2026-02-01T08:00:00.000Z',
        excerptLines: [
            'Section 1: The 3-Tier Retention Method (Sabaq, Sabqi, Manzil).',
            'Section 2: Top 40 Mutashabihat Pairs in Juz 1-10.',
            'Section 3: Weekly Teacher Assessment Rubric & Mistake Log.',
        ],
    },
    {
        id: 'bk_tafseer_juz_amma',
        serialNumber: 'BK-0005',
        title: 'Tafseer Ibn Kathir — Selected Surahs Study Workbook',
        author: 'Imam Ibn Kathir (Abridged Academy Edition)',
        category: 'Tafseer Books',
        language: 'English',
        description:
            'Authentic tafseer workbook covering Surah Al-Fatihah, Al-Kahf, Yaseen, Ar-Rahman, and Juz Amma.',
        coverImage: '/images/hero-student-session.jpg',
        fileName: 'tafseer-selected-surahs.pdf',
        storageFile: 'tafseer-selected-surahs.pdf',
        accessType: 'Paid',
        allowDownload: true,
        assignedCourses: ['Tafseer', 'Quran Translation'],
        assignedPlans: ['Monthly Standard', 'Monthly Hifz Intensive', 'Yearly Scholar'],
        status: 'Active',
        viewsCount: 83,
        downloadsCount: 41,
        uploadedBy: 'admin@qutor.com',
        uploadedAt: '2026-02-08T08:00:00.000Z',
        updatedAt: '2026-02-08T08:00:00.000Z',
        excerptLines: [
            'Unit 1: Tafseer of Surah Al-Fatihah — The Seven Oft-Repeated Verses.',
            'Unit 2: Surah Al-Asr — Four Pillars of Salvation (Iman, Righteous Deeds, Truth, Patience).',
            'Unit 3: Reflection Questions for Weekly Tafseer Discussions.',
        ],
    },
    {
        id: 'bk_islamic_studies_kids',
        serialNumber: 'BK-0006',
        title: "Daily Duas, Seerah & Adab for Young Muslims",
        author: 'Ustadha Maryam',
        category: "Children's Islamic Books",
        language: 'English & Arabic',
        description:
            'Illustrated-style study guide of essential Sunnah duas, five pillars of Islam, and prophetic character.',
        coverImage: '/images/tutor-maryam.jpg',
        fileName: 'daily-duas-islamic-studies.pdf',
        storageFile: 'daily-duas-islamic-studies.pdf',
        accessType: 'Free',
        allowDownload: true,
        assignedCourses: ['Islamic Studies', 'Noorani Qaida'],
        assignedPlans: [],
        status: 'Active',
        viewsCount: 112,
        downloadsCount: 77,
        uploadedBy: 'admin@qutor.com',
        uploadedAt: '2026-02-12T08:00:00.000Z',
        updatedAt: '2026-02-12T08:00:00.000Z',
        excerptLines: [
            'Part 1: The Five Pillars of Islam & Six Articles of Faith.',
            'Part 2: Morning & Evening Adhkar and Duas before eating, sleeping, and studying.',
            'Part 3: Stories from the Seerah of Prophet Muhammad (peace be upon him).',
        ],
    },
];

export async function ensureSeedBooks(): Promise<BookRecord[]> {
    await fs.mkdir(STORAGE_BOOKS_DIR, { recursive: true });
    await fs.mkdir(STORAGE_COVERS_DIR, { recursive: true });

    const existing = await bookRepo.readAll();
    if (existing.length > 0) {
        return existing;
    }

    const seeded: BookRecord[] = [];
    for (const item of SEED_BOOKS) {
        const pdfPath = path.join(STORAGE_BOOKS_DIR, item.storageFile);
        const buf = buildValidPdfBuffer({
            title: item.title,
            author: item.author,
            category: item.category,
            language: item.language,
            description: item.description,
            excerptLines: item.excerptLines,
        });
        await fs.writeFile(pdfPath, buf);
        const { excerptLines: _unused, ...rest } = item;
        void _unused;
        seeded.push({
            ...rest,
            fileSizeBytes: buf.length,
        });
    }

    await bookRepo.writeAll(seeded);
    return seeded;
}

export async function listBooks(options?: {
    includeInactive?: boolean;
    category?: string;
    search?: string;
}): Promise<BookRecord[]> {
    let items = await ensureSeedBooks();
    if (!options?.includeInactive) {
        items = items.filter((b) => b.status === 'Active');
    }
    if (options?.category && options.category !== 'All') {
        items = items.filter((b) => b.category === options.category);
    }
    if (options?.search?.trim()) {
        const q = options.search.toLowerCase().trim();
        items = items.filter(
            (b) =>
                b.title.toLowerCase().includes(q) ||
                b.author.toLowerCase().includes(q) ||
                b.category.toLowerCase().includes(q) ||
                b.language.toLowerCase().includes(q)
        );
    }
    return items;
}

export async function getBookById(id: string): Promise<BookRecord> {
    const books = await ensureSeedBooks();
    const book = books.find((b) => b.id === id);
    if (!book) throw new NotFoundError('Book not found.');
    return book;
}

export function validatePdfBuffer(buf: Buffer, fileName: string, maxMb = 25): void {
    validatePdfUpload(buf, fileName, maxMb);
}

export async function createBookRecord(input: {
    title: string;
    author: string;
    category: string;
    language: string;
    description: string;
    coverImage?: string;
    pdfBuffer: Buffer;
    originalFileName: string;
    accessType: 'Free' | 'Paid';
    allowDownload: boolean;
    assignedCourses: string[];
    assignedPlans: string[];
    status: 'Active' | 'Inactive';
    uploadedBy: string;
}): Promise<BookRecord> {
    const safeName = validatePdfUpload(input.pdfBuffer, input.originalFileName);
    const books = await ensureSeedBooks();
    const serialNumber = generateNextSerial(books, 'BK');
    const id = `bk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const storageFile = `${id}-${safeName}`;

    await storeProtectedPdfFile(storageFile, input.pdfBuffer);

    const nowIso = new Date().toISOString();
    const record: BookRecord = {
        id,
        serialNumber,
        title: input.title,
        author: input.author,
        category: input.category,
        language: input.language || 'Arabic & English',
        description: input.description || '',
        coverImage: input.coverImage || '/images/hero-quran-desk.jpg',
        fileName: safeName,
        storageFile,
        fileSizeBytes: input.pdfBuffer.length,
        accessType: input.accessType,
        allowDownload: input.allowDownload,
        assignedCourses: input.assignedCourses,
        assignedPlans: input.assignedPlans,
        status: input.status,
        viewsCount: 0,
        downloadsCount: 0,
        uploadedBy: input.uploadedBy,
        uploadedAt: nowIso,
        updatedAt: nowIso,
    };

    await bookRepo.writeAll([record, ...books]);

    await logAuditEvent({
        actorEmail: input.uploadedBy,
        actorRole: 'admin',
        action: 'book_uploaded',
        entityType: 'book',
        entityId: record.serialNumber,
        details: { title: record.title, category: record.category, accessType: record.accessType },
    });

    return record;
}

export async function saveUploadedCoverImage(buf: Buffer, originalName: string): Promise<string> {
    return storeCoverImageFile(buf, originalName);
}

export async function updateBookRecord(
    id: string,
    updates: Partial<{
        title: string;
        author: string;
        category: string;
        language: string;
        description: string;
        coverImage: string;
        accessType: 'Free' | 'Paid';
        allowDownload: boolean;
        assignedCourses: string[];
        assignedPlans: string[];
        status: 'Active' | 'Inactive';
    }>,
    replacementPdf?: { buffer: Buffer; fileName: string },
    actorEmail = 'admin@qutor.com'
): Promise<BookRecord> {
    const books = await ensureSeedBooks();
    const idx = books.findIndex((b) => b.id === id);
    if (idx === -1) throw new NotFoundError('Book not found.');

    const current = books[idx];
    let storageFile = current.storageFile;
    let fileName = current.fileName;
    let fileSizeBytes = current.fileSizeBytes;

    if (replacementPdf) {
        validatePdfBuffer(replacementPdf.buffer, replacementPdf.fileName);
        const safeName = replacementPdf.fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
        storageFile = `${current.id}-${Date.now()}-${safeName}`;
        fileName = safeName;
        fileSizeBytes = replacementPdf.buffer.length;
        await fs.mkdir(STORAGE_BOOKS_DIR, { recursive: true });
        await fs.writeFile(path.join(STORAGE_BOOKS_DIR, storageFile), replacementPdf.buffer);
    }

    const updated: BookRecord = {
        ...current,
        ...updates,
        storageFile,
        fileName,
        fileSizeBytes,
        updatedAt: new Date().toISOString(),
    };
    books[idx] = updated;
    await bookRepo.writeAll(books);

    await logAuditEvent({
        actorEmail,
        actorRole: 'admin',
        action: 'book_updated',
        entityType: 'book',
        entityId: updated.serialNumber,
        details: { title: updated.title, replacedPdf: Boolean(replacementPdf) },
    });

    return updated;
}

export async function deleteBookRecord(id: string, actorEmail: string): Promise<void> {
    const books = await ensureSeedBooks();
    const target = books.find((b) => b.id === id);
    if (!target) throw new NotFoundError('Book not found.');
    const next = books.filter((b) => b.id !== id);
    await bookRepo.writeAll(next);

    await logAuditEvent({
        actorEmail,
        actorRole: 'admin',
        action: 'book_deleted',
        entityType: 'book',
        entityId: target.serialNumber,
        details: { title: target.title },
    });
}

export async function canUserAccessBook(input: {
    book: BookRecord;
    userEmail: string;
    userRole: 'student' | 'tutor' | 'admin';
}): Promise<{ allowed: boolean; reason?: string }> {
    if (input.userRole === 'admin' || input.userRole === 'tutor') {
        return { allowed: true };
    }
    if (input.book.status !== 'Active') {
        return { allowed: false, reason: 'This book is currently inactive.' };
    }
    if (input.book.accessType === 'Free') {
        return { allowed: true };
    }

    const [activeSub, student] = await Promise.all([
        getActiveSubscriptionForStudent(input.userEmail),
        findStudentByEmail(input.userEmail),
    ]);

    if (!activeSub && student?.feeStatus !== 'Paid') {
        return {
            allowed: false,
            reason: 'Paid subscription required to unlock this book.',
        };
    }

    if (input.book.assignedPlans.length > 0 && activeSub) {
        const matchesPlan = input.book.assignedPlans.some((p) =>
            activeSub.planName.toLowerCase().includes(p.toLowerCase())
        );
        if (matchesPlan) return { allowed: true };
    }

    if (input.book.assignedCourses.length > 0 && student) {
        const matchesCourse = input.book.assignedCourses.some(
            (c) => c.toLowerCase() === student.course.toLowerCase()
        );
        if (matchesCourse) return { allowed: true };
    }

    if (activeSub) return { allowed: true };

    return {
        allowed: false,
        reason: 'Upgrade your subscription plan or enroll in an assigned course to access this book.',
    };
}

export async function readBookPdfFile(input: {
    bookId: string;
    userEmail: string;
    userRole: 'student' | 'tutor' | 'admin';
    mode: 'preview' | 'download';
}): Promise<{ buffer: Buffer; book: BookRecord }> {
    const book = await getBookById(input.bookId);
    const access = await canUserAccessBook({
        book,
        userEmail: input.userEmail,
        userRole: input.userRole,
    });
    if (!access.allowed) {
        throw new ForbiddenError(access.reason ?? 'Not authorized to access this book.');
    }

    if (input.mode === 'download' && !book.allowDownload && input.userRole !== 'admin') {
        throw new ForbiddenError('Downloads are restricted for this copyrighted book. Online reading is enabled.');
    }

    const filePath = path.join(STORAGE_BOOKS_DIR, path.basename(book.storageFile));
    let buffer: Buffer;
    try {
        buffer = await fs.readFile(filePath);
    } catch {
        // Fallback regenerate if sample file was removed
        buffer = buildValidPdfBuffer({
            title: book.title,
            author: book.author,
            category: book.category,
            language: book.language,
            description: book.description,
            excerptLines: ['Authorized PDF document from Qutor Islamic Library.'],
        });
        await fs.mkdir(STORAGE_BOOKS_DIR, { recursive: true });
        await fs.writeFile(filePath, buffer);
    }

    // Increment counters + record recent opened
    const books = await ensureSeedBooks();
    const idx = books.findIndex((b) => b.id === book.id);
    if (idx !== -1) {
        books[idx] = {
            ...books[idx],
            viewsCount: books[idx].viewsCount + (input.mode === 'preview' ? 1 : 0),
            downloadsCount: books[idx].downloadsCount + (input.mode === 'download' ? 1 : 0),
        };
        await bookRepo.writeAll(books);
    }

    await recordBookOpened(input.userEmail, book.id);

    return { buffer, book };
}

export async function getBookActivityForUser(email: string): Promise<BookUserActivity> {
    const normalized = email.toLowerCase().trim();
    const all = await activityRepo.readAll();
    return (
        all.find((a) => a.userEmail.toLowerCase() === normalized) ?? {
            id: `act_${normalized}`,
            userEmail: normalized,
            favorites: [],
            recentBookIds: [],
            updatedAt: new Date().toISOString(),
        }
    );
}

export async function toggleBookFavorite(email: string, bookId: string): Promise<BookUserActivity> {
    await getBookById(bookId);
    const normalized = email.toLowerCase().trim();
    const all = await activityRepo.readAll();
    const idx = all.findIndex((a) => a.userEmail.toLowerCase() === normalized);
    const current =
        idx >= 0
            ? all[idx]
            : {
                  id: `act_${Date.now()}`,
                  userEmail: normalized,
                  favorites: [],
                  recentBookIds: [],
                  updatedAt: new Date().toISOString(),
              };

    const hasFav = current.favorites.includes(bookId);
    const updated: BookUserActivity = {
        ...current,
        favorites: hasFav
            ? current.favorites.filter((id) => id !== bookId)
            : [bookId, ...current.favorites],
        updatedAt: new Date().toISOString(),
    };

    if (idx >= 0) all[idx] = updated;
    else all.unshift(updated);

    await activityRepo.writeAll(all);
    return updated;
}

export async function recordBookOpened(email: string, bookId: string): Promise<void> {
    const normalized = email.toLowerCase().trim();
    const all = await activityRepo.readAll();
    const idx = all.findIndex((a) => a.userEmail.toLowerCase() === normalized);
    const current =
        idx >= 0
            ? all[idx]
            : {
                  id: `act_${Date.now()}`,
                  userEmail: normalized,
                  favorites: [],
                  recentBookIds: [],
                  updatedAt: new Date().toISOString(),
              };

    const nextRecent = [bookId, ...current.recentBookIds.filter((id) => id !== bookId)].slice(0, 12);
    const updated: BookUserActivity = {
        ...current,
        recentBookIds: nextRecent,
        updatedAt: new Date().toISOString(),
    };

    if (idx >= 0) all[idx] = updated;
    else all.unshift(updated);

    await activityRepo.writeAll(all);
}
