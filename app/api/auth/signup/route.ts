import { NextResponse } from 'next/server';
import { attachSessionCookie } from '@/lib/auth/session';
import { handleApiError, parseJsonBody } from '@/lib/errors';
import { runWithIdempotency } from '@/lib/resilience/idempotency';
import { registerUser } from '@/lib/services/authService';
import { validateSignupInput } from '@/lib/validators/authValidator';

export async function POST(request: Request) {
    try {
        const payload = await parseJsonBody<Record<string, unknown>>(request);
        const input = validateSignupInput(payload);
        const idempotencyKey =
            request.headers.get('Idempotency-Key') ??
            (typeof payload.idempotencyKey === 'string' ? payload.idempotencyKey : undefined);

        const result = await runWithIdempotency(
            idempotencyKey,
            'auth_signup',
            { email: input.email, role: input.role },
            async () => {
                const { sessionUser, lead } = await registerUser(input, idempotencyKey);
                return {
                    statusCode: 201,
                    body: {
                        success: true,
                        user: sessionUser,
                        lead,
                        redirectTo: '/dashboard',
                    },
                };
            }
        );

        const response = NextResponse.json(result.body, { status: result.statusCode });
        attachSessionCookie(response, result.body.user, request);
        return response;
    } catch (error) {
        return handleApiError(error, 'Failed to create account.');
    }
}
