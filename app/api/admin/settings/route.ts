import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth/authorize';
import { handleApiError, parseJsonBody } from '@/lib/errors';
import { logAuditEvent } from '@/lib/services/auditService';
import { getPlatformSettings, updatePlatformSettings } from '@/lib/services/settingsService';
import { validatePlatformSettingsInput } from '@/lib/validators/settingsValidator';

export async function GET() {
    try {
        await requireRole(['admin']);
        const settings = await getPlatformSettings();
        return NextResponse.json({ settings });
    } catch (error) {
        return handleApiError(error, 'Failed to load platform settings.');
    }
}

export async function PUT(request: Request) {
    try {
        const session = await requireRole(['admin']);
        const payload = await parseJsonBody<Record<string, unknown>>(request);
        const validated = validatePlatformSettingsInput(payload);
        const updated = await updatePlatformSettings(validated);

        await logAuditEvent({
            actorEmail: session.email,
            actorRole: 'admin',
            action: 'platform_settings_updated',
            entityType: 'settings',
            details: { updatedKeys: Object.keys(validated) },
        });

        return NextResponse.json({ success: true, settings: updated });
    } catch (error) {
        return handleApiError(error, 'Failed to save platform settings.');
    }
}
