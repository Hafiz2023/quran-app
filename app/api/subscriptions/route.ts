import { NextResponse } from 'next/server';
import { requireSession } from '@/lib/auth/authorize';
import { handleApiError } from '@/lib/errors';
import {
    listAllSubscriptions,
    listSubscriptionsForStudent,
} from '@/lib/services/subscriptionService';

export async function GET() {
    try {
        const session = await requireSession();
        if (session.role === 'admin') {
            const subscriptions = await listAllSubscriptions();
            return NextResponse.json({ subscriptions });
        }
        const subscriptions = await listSubscriptionsForStudent(session.email);
        return NextResponse.json({ subscriptions });
    } catch (error) {
        return handleApiError(error, 'Failed to load subscriptions.');
    }
}
