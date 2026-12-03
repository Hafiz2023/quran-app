import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth/authorize';
import { handleApiError, parseJsonBody, ValidationError } from '@/lib/errors';
import {
    createFullBackupSnapshot,
    restoreBackupSnapshot,
} from '@/lib/services/auditService';

export async function GET() {
    try {
        await requireRole(['admin']);
        const snapshot = await createFullBackupSnapshot();
        return new NextResponse(JSON.stringify(snapshot, null, 2), {
            status: 200,
            headers: {
                'Content-Type': 'application/json',
                'Content-Disposition': `attachment; filename="qutor-backup-${new Date().toISOString().slice(0, 10)}.json"`,
            },
        });
    } catch (error) {
        return handleApiError(error, 'Failed to export backup.');
    }
}

export async function POST(request: Request) {
    try {
        const session = await requireRole(['admin']);
        const payload = await parseJsonBody<Record<string, unknown>>(request);
        const collections = payload.collections;
        if (!collections || typeof collections !== 'object' || Array.isArray(collections)) {
            throw new ValidationError('Invalid backup snapshot format: missing collections object.');
        }

        const result = await restoreBackupSnapshot(
            collections as Record<string, unknown>,
            session.email
        );

        return NextResponse.json({ success: true, ...result });
    } catch (error) {
        return handleApiError(error, 'Failed to restore backup snapshot.');
    }
}
