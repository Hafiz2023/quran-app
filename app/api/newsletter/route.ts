import { NextResponse } from 'next/server';
import { handleApiError, parseJsonBody } from '@/lib/errors';
import { subscribeNewsletter } from '@/lib/services/communicationService';
import { validateNewsletterInput } from '@/lib/validators/communicationValidator';

export async function POST(request: Request) {
    try {
        const payload = await parseJsonBody<Record<string, unknown>>(request);
        const { email } = validateNewsletterInput(payload);
        const subscription = await subscribeNewsletter(email);
        return NextResponse.json({ success: true, subscription }, { status: 201 });
    } catch (error) {
        return handleApiError(error, 'Failed to subscribe to newsletter.');
    }
}
