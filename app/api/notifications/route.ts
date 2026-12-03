import { NextResponse } from 'next/server';
import { requireSession } from '@/lib/auth/authorize';
import { handleApiError, parseJsonBody } from '@/lib/errors';
import {
    listNotificationsForUser,
    markAllNotificationsRead,
    markNotificationRead,
} from '@/lib/services/notificationService';

export async function GET() {
    try {
        const session = await requireSession();
        const notifications = await listNotificationsForUser(session.email, session.role);
        return NextResponse.json({
            notifications,
            unreadCount: notifications.filter((n) => !n.isRead).length,
        });
    } catch (error) {
        return handleApiError(error, 'Failed to load notifications.');
    }
}

export async function PATCH(request: Request) {
    try {
        const session = await requireSession();
        const payload = await parseJsonBody<Record<string, unknown>>(request).catch(
            () => ({} as Record<string, unknown>)
        );
        if (payload.markAll === true) {
            const count = await markAllNotificationsRead(session.email, session.role);
            return NextResponse.json({ success: true, markedCount: count });
        }
        if (typeof payload.id === 'string' && payload.id.trim()) {
            const updated = await markNotificationRead(
                payload.id.trim(),
                session.email,
                session.role === 'admin'
            );
            return NextResponse.json({ success: true, notification: updated });
        }
        return NextResponse.json({ success: true });
    } catch (error) {
        return handleApiError(error, 'Failed to update notifications.');
    }
}
