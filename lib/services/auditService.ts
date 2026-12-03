import { promises as fs } from 'fs';
import path from 'path';
import { JsonRepository } from '@/lib/repositories/jsonRepository';

export interface AuditLogRecord {
    id: string;
    actorEmail: string;
    actorRole: string;
    action: string;
    entityType: string;
    entityId?: string;
    details: Record<string, unknown>;
    createdAt: string;
}

export interface ErrorLogRecord {
    id: string;
    route: string;
    message: string;
    actorEmail?: string;
    stack?: string;
    createdAt: string;
}

const auditRepo = new JsonRepository<AuditLogRecord>('audit_logs.json');
const errorRepo = new JsonRepository<ErrorLogRecord>('error_logs.json');

export async function logAuditEvent(input: {
    actorEmail: string;
    actorRole: string;
    action: string;
    entityType: string;
    entityId?: string;
    details?: Record<string, unknown>;
}): Promise<AuditLogRecord> {
    const items = await auditRepo.readAll();
    const entry: AuditLogRecord = {
        id: `aud_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        actorEmail: input.actorEmail,
        actorRole: input.actorRole,
        action: input.action,
        entityType: input.entityType,
        ...(input.entityId ? { entityId: input.entityId } : {}),
        details: input.details ?? {},
        createdAt: new Date().toISOString(),
    };
    await auditRepo.writeAll([entry, ...items].slice(0, 1000));
    return entry;
}

export async function listAuditLogs(limit = 150): Promise<AuditLogRecord[]> {
    const items = await auditRepo.readAll();
    return items.slice(0, limit);
}

export async function logSystemError(input: {
    route: string;
    message: string;
    actorEmail?: string;
    stack?: string;
}): Promise<void> {
    try {
        const items = await errorRepo.readAll();
        const entry: ErrorLogRecord = {
            id: `err_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            route: input.route,
            message: input.message,
            ...(input.actorEmail ? { actorEmail: input.actorEmail } : {}),
            ...(input.stack ? { stack: input.stack.slice(0, 800) } : {}),
            createdAt: new Date().toISOString(),
        };
        await errorRepo.writeAll([entry, ...items].slice(0, 300));
    } catch {
        // never crash primary flow on error logging
    }
}

export async function listErrorLogs(limit = 100): Promise<ErrorLogRecord[]> {
    const items = await errorRepo.readAll();
    return items.slice(0, limit);
}

const BACKUP_DATA_FILES = [
    'users.json',
    'students.json',
    'tutors.json',
    'bookings.json',
    'leads.json',
    'messages.json',
    'subscription_plans.json',
    'subscriptions.json',
    'payments.json',
    'replacement_history.json',
    'tutor_leaves.json',
    'salary_deductions.json',
    'salary_payouts.json',
    'salary_disputes.json',
    'books.json',
    'book_activity.json',
    'notifications.json',
    'settings.json',
    'audit_logs.json',
] as const;

export async function createFullBackupSnapshot(): Promise<{
    exportedAt: string;
    version: string;
    collections: Record<string, unknown>;
}> {
    const dataDir = path.join(process.cwd(), 'data');
    const collections: Record<string, unknown> = {};

    for (const fileName of BACKUP_DATA_FILES) {
        const filePath = path.join(dataDir, fileName);
        try {
            const raw = await fs.readFile(filePath, 'utf8');
            collections[fileName] = JSON.parse(raw);
        } catch {
            collections[fileName] = fileName === 'settings.json' ? {} : [];
        }
    }

    return {
        exportedAt: new Date().toISOString(),
        version: '1.0',
        collections,
    };
}

export async function restoreBackupSnapshot(
    collections: Record<string, unknown>,
    actorEmail: string
): Promise<{ restoredFiles: string[] }> {
    const dataDir = path.join(process.cwd(), 'data');
    await fs.mkdir(dataDir, { recursive: true });
    const restoredFiles: string[] = [];

    for (const fileName of BACKUP_DATA_FILES) {
        if (!(fileName in collections)) continue;
        const payload = collections[fileName];
        if (fileName === 'settings.json') {
            if (typeof payload !== 'object' || payload === null || Array.isArray(payload)) continue;
        } else if (!Array.isArray(payload)) {
            continue;
        }

        const filePath = path.join(dataDir, fileName);
        const tempPath = `${filePath}.tmp`;
        await fs.writeFile(tempPath, JSON.stringify(payload, null, 2), 'utf8');
        await fs.rename(tempPath, filePath);
        restoredFiles.push(fileName);
    }

    await logAuditEvent({
        actorEmail,
        actorRole: 'admin',
        action: 'backup_restored',
        entityType: 'system',
        details: { restoredFiles },
    });

    return { restoredFiles };
}
