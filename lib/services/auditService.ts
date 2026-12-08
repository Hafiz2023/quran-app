import { JsonRepository } from '@/lib/repositories/jsonRepository';
import { getPlatformSettings, updatePlatformSettings, type PlatformSettings } from './settingsService';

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

export const BACKUP_DATA_FILES = [
    'users.json',
    'students.json',
    'tutors.json',
    'bookings.json',
    'leads.json',
    'messages.json',
    'newsletter.json',
    'subscription_plans.json',
    'subscriptions.json',
    'payments.json',
    'fee_vouchers.json',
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
    'error_logs.json',
    'idempotency.json',
    'email_dlq.json',
    'exams.json',
] as const;

export async function createFullBackupSnapshot(): Promise<{
    exportedAt: string;
    version: string;
    collections: Record<string, unknown>;
}> {
    const collections: Record<string, unknown> = {};

    for (const fileName of BACKUP_DATA_FILES) {
        if (fileName === 'settings.json') {
            collections[fileName] = await getPlatformSettings();
            continue;
        }
        const repo = new JsonRepository<{ id: string | number }>(fileName);
        collections[fileName] = await repo.readAll();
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
    const restoredFiles: string[] = [];

    for (const fileName of BACKUP_DATA_FILES) {
        if (!(fileName in collections)) continue;
        const payload = collections[fileName];
        if (fileName === 'settings.json') {
            if (typeof payload !== 'object' || payload === null || Array.isArray(payload)) continue;
            await updatePlatformSettings(payload as Partial<PlatformSettings>);
            restoredFiles.push(fileName);
            continue;
        }
        if (!Array.isArray(payload)) continue;

        const repo = new JsonRepository<{ id: string | number }>(fileName);
        await repo.writeAll(payload as Array<{ id: string | number }>);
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
