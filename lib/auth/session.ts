import crypto from 'crypto';
import { cookies } from 'next/headers';
import type { NextResponse } from 'next/server';
import { AppError } from '@/lib/errors';

export type UserRole = 'student' | 'tutor' | 'admin';

export interface SessionPayload {
    userId: string;
    email: string;
    name: string;
    role: UserRole;
    exp: number;
}

export const SESSION_COOKIE_NAME = 'qutor_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getAuthSecret(): string {
    const envSecret = process.env.AUTH_SECRET?.trim();
    if (envSecret) return envSecret;

    if (process.env.NODE_ENV === 'production') {
        throw new AppError(
            'Authentication is not configured on the server.',
            503,
            'AUTH_CONFIGURATION_ERROR'
        );
    }

    return crypto
        .createHash('sha256')
        .update(`qutor-local-dev:${process.cwd()}`)
        .digest('hex');
}

export function hashPassword(password: string): string {
    const salt = crypto.randomBytes(16).toString('hex');
    const derived = crypto.scryptSync(password, salt, 64).toString('hex');
    return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
    const parts = storedHash.split(':');
    if (parts.length !== 2) return false;
    const [salt, keyHex] = parts;
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(keyHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
}

export function signSessionToken(user: Omit<SessionPayload, 'exp'>): string {
    const payload: SessionPayload = {
        ...user,
        exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
    };
    const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
    const signature = crypto
        .createHmac('sha256', getAuthSecret())
        .update(encoded)
        .digest('base64url');
    return `${encoded}.${signature}`;
}

export function verifySessionToken(token: string | undefined | null): SessionPayload | null {
    if (!token) return null;
    const parts = token.split('.');
    if (parts.length !== 2) return null;

    const [encoded, signature] = parts;
    const expectedSig = crypto
        .createHmac('sha256', getAuthSecret())
        .update(encoded)
        .digest('base64url');

    const sigBuf = Buffer.from(signature, 'utf8');
    const expectedBuf = Buffer.from(expectedSig, 'utf8');
    if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
        return null;
    }

    try {
        const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionPayload;
        if (
            !parsed?.userId ||
            !parsed?.email ||
            !['student', 'tutor', 'admin'].includes(parsed.role) ||
            typeof parsed.exp !== 'number' ||
            parsed.exp < Math.floor(Date.now() / 1000)
        ) {
            return null;
        }
        return parsed;
    } catch {
        return null;
    }
}

export async function getServerSession(): Promise<SessionPayload | null> {
    const store = await cookies();
    const token = store.get(SESSION_COOKIE_NAME)?.value;
    return verifySessionToken(token);
}

function shouldUseSecureCookie(request?: Request): boolean {
    if (process.env.FORCE_SECURE_COOKIE === 'true') return true;
    if (!request) return false;
    const proto = request.headers.get('x-forwarded-proto');
    if (proto) return proto.split(',')[0].trim() === 'https';
    return request.url.startsWith('https://');
}

export function attachSessionCookie(
    response: NextResponse,
    user: Omit<SessionPayload, 'exp'>,
    request?: Request
): void {
    const token = signSessionToken(user);
    response.cookies.set(SESSION_COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: 'lax',
        secure: shouldUseSecureCookie(request),
        path: '/',
        maxAge: SESSION_TTL_SECONDS,
    });
}

export function clearSessionCookie(response: NextResponse, request?: Request): void {
    response.cookies.set(SESSION_COOKIE_NAME, '', {
        httpOnly: true,
        sameSite: 'lax',
        secure: shouldUseSecureCookie(request),
        path: '/',
        maxAge: 0,
    });
}
