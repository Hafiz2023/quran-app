import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth/authorize';
import { handleApiError } from '@/lib/errors';
import { listAuditLogs, listErrorLogs } from '@/lib/services/auditService';

export async function GET() {
    try {
        await requireRole(['admin']);
        const [auditLogs, errorLogs] = await Promise.all([
            listAuditLogs(200),
            listErrorLogs(100),
        ]);
        return NextResponse.json({ auditLogs, errorLogs });
    } catch (error) {
        return handleApiError(error, 'Failed to load audit logs.');
    }
}
