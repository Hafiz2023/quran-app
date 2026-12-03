import { JsonRepository } from '@/lib/repositories/jsonRepository';
import type { UserRole } from '@/lib/auth/session';

export interface NotificationRecord {
    id: string;
    recipientEmail: string;
    recipientRole: UserRole;
    title: string;
    message: string;
    category: 'booking' | 'replacement' | 'payment' | 'salary' | 'library' | 'reminder' | 'system';
    actionUrl?: string;
    isRead: boolean;
    createdAt: string;
}

const notificationRepo = new JsonRepository<NotificationRecord>('notifications.json');

export async function createNotification(input: {
    recipientEmail: string;
    recipientRole: UserRole;
    title: string;
    message: string;
    category?: NotificationRecord['category'];
    actionUrl?: string;
}): Promise<NotificationRecord> {
    const items = await notificationRepo.readAll();
    const record: NotificationRecord = {
        id: `ntf_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        recipientEmail: input.recipientEmail.toLowerCase().trim(),
        recipientRole: input.recipientRole,
        title: input.title,
        message: input.message,
        category: input.category ?? 'system',
        ...(input.actionUrl ? { actionUrl: input.actionUrl } : {}),
        isRead: false,
        createdAt: new Date().toISOString(),
    };
    await notificationRepo.writeAll([record, ...items].slice(0, 500));
    return record;
}

export async function listNotificationsForUser(email: string, role?: UserRole): Promise<NotificationRecord[]> {
    const normalized = email.toLowerCase().trim();
    const items = await notificationRepo.readAll();
    return items.filter(
        (n) =>
            n.recipientEmail.toLowerCase() === normalized ||
            (role === 'admin' && n.recipientRole === 'admin' && n.recipientEmail === 'all-admins')
    );
}

export async function markNotificationRead(id: string, email: string, isAdmin = false): Promise<NotificationRecord | null> {
    const items = await notificationRepo.readAll();
    const normalized = email.toLowerCase().trim();
    let updatedItem: NotificationRecord | null = null;
    const next = items.map((n) => {
        if (n.id === id && (isAdmin || n.recipientEmail.toLowerCase() === normalized || n.recipientEmail === 'all-admins')) {
            updatedItem = { ...n, isRead: true };
            return updatedItem;
        }
        return n;
    });
    if (updatedItem) {
        await notificationRepo.writeAll(next);
    }
    return updatedItem;
}

export async function markAllNotificationsRead(email: string, role?: UserRole): Promise<number> {
    const items = await notificationRepo.readAll();
    const normalized = email.toLowerCase().trim();
    let count = 0;
    const next = items.map((n) => {
        const matches =
            n.recipientEmail.toLowerCase() === normalized ||
            (role === 'admin' && n.recipientRole === 'admin' && n.recipientEmail === 'all-admins');
        if (matches && !n.isRead) {
            count += 1;
            return { ...n, isRead: true };
        }
        return n;
    });
    if (count > 0) {
        await notificationRepo.writeAll(next);
    }
    return count;
}
