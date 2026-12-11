import { promises as fs } from 'fs';
import path from 'path';
import { ValidationError } from '@/lib/errors';

export const STORAGE_BOOKS_DIR = path.join(process.cwd(), 'storage', 'books');
export const STORAGE_COVERS_DIR = path.join(process.cwd(), 'storage', 'covers');

function getProtectedPdfPath(storageFileName: string): string {
    const normalizedStorageFileName = storageFileName.replace(/[\\/]+/g, path.sep);
    const fullPath = path.resolve(STORAGE_BOOKS_DIR, normalizedStorageFileName);
    const relativePath = path.relative(STORAGE_BOOKS_DIR, fullPath);
    if (
        !relativePath ||
        relativePath === '..' ||
        relativePath.startsWith(`..${path.sep}`) ||
        path.isAbsolute(relativePath)
    ) {
        throw new ValidationError('Invalid PDF storage path.');
    }
    return fullPath;
}

/**
 * Validates uploaded PDF binary signature (%PDF-), extension, and size limit.
 */
export function validatePdfUpload(buffer: Buffer, fileName: string, maxMb = 25): string {
    const lower = fileName.toLowerCase();
    if (!lower.endsWith('.pdf')) {
        throw new ValidationError('Only .pdf files are permitted in the PDF Book Store.');
    }
    const maxBytes = maxMb * 1024 * 1024;
    if (buffer.length === 0 || buffer.length > maxBytes) {
        throw new ValidationError(`PDF file size must be between 1 byte and ${maxMb} MB.`);
    }
    const header = buffer.subarray(0, 5).toString('ascii');
    if (header !== '%PDF-') {
        throw new ValidationError('Uploaded file failed PDF signature (%PDF-) validation.');
    }
    return fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
}

export async function storeProtectedPdfFile(
    storageFileName: string,
    buffer: Buffer
): Promise<string> {
    await fs.mkdir(STORAGE_BOOKS_DIR, { recursive: true });
    const fullPath = path.join(STORAGE_BOOKS_DIR, path.basename(storageFileName));
    await fs.writeFile(fullPath, buffer);
    return fullPath;
}

export async function readProtectedPdfFile(storageFileName: string): Promise<Buffer> {
    return fs.readFile(getProtectedPdfPath(storageFileName));
}

export async function storeCoverImageFile(
    buffer: Buffer,
    originalName: string
): Promise<string> {
    const ext = path.extname(originalName).toLowerCase();
    if (!['.jpg', '.jpeg', '.png', '.webp'].includes(ext)) {
        throw new ValidationError('Cover image must be JPG, PNG, or WebP.');
    }
    if (buffer.length === 0 || buffer.length > 5 * 1024 * 1024) {
        throw new ValidationError('Cover image must be under 5 MB.');
    }
    await fs.mkdir(STORAGE_COVERS_DIR, { recursive: true });
    const fileName = `cover_${Date.now()}_${Math.random().toString(36).slice(2, 6)}${ext}`;
    await fs.writeFile(path.join(STORAGE_COVERS_DIR, fileName), buffer);
    return `/api/books/covers/${fileName}`;
}
