import { NextResponse } from 'next/server';
import { attachSessionCookie } from '@/lib/auth/session';
import { handleApiError, parseJsonBody } from '@/lib/errors';
import { authenticateUser } from '@/lib/services/authService';
import { validateLoginInput } from '@/lib/validators/authValidator';

export async function POST(request: Request) {
    try {
        const payload = await parseJsonBody<Record<string, unknown>>(request);
        const input = validateLoginInput(payload);
        const user = await authenticateUser(input);

        const response = NextResponse.json({
            success: true,
            user,
            redirectTo: user.role === 'admin' ? '/admin' : '/dashboard',
        });
        attachSessionCookie(response, user, request);
        return response;
    } catch (error) {
        return handleApiError(error, 'Failed to sign in.');
    }
}
