import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth/authorize';
import { handleApiError, ValidationError } from '@/lib/errors';
import { JsonRepository } from '@/lib/repositories/jsonRepository';
import { BACKUP_DATA_FILES, logAuditEvent } from '@/lib/services/auditService';
import { getPlatformSettings, updatePlatformSettings } from '@/lib/services/settingsService';
import { getDatabase } from '@/lib/db/client';

export async function POST() {
    try {
        const session = await requireRole(['admin']);
        if (!getDatabase()) {
            throw new ValidationError(
                'DATABASE_URL is not configured in .env.local for Drizzle.'
            );
        }

        const synced: Array<{ table: string; count: number }> = [];

        for (const fileName of BACKUP_DATA_FILES) {
            if (fileName === 'settings.json') {
                const currentSettings = await getPlatformSettings();
                await updatePlatformSettings(currentSettings);
                synced.push({ table: 'platform_settings', count: 1 });
                continue;
            }

            const repo = new JsonRepository<{ id: string | number }>(fileName);
            const result = await repo.syncLocalFileToDatabase();
            synced.push(result);
        }

        await logAuditEvent({
            actorEmail: session.email,
            actorRole: 'admin',
            action: 'supabase_sync',
            entityType: 'system',
            details: { tablesSynced: synced.length, storage: 'postgres' },
        });

        return NextResponse.json({
            success: true,
            synced,
        });
    } catch (error) {
        return handleApiError(error, 'Failed to sync local data to Supabase.');
    }
}
