import { ForbiddenError, UnauthorizedError } from '@/lib/errors';
import { getServerSession, type SessionPayload, type UserRole } from './session';

/**
 * Isolated authorization layer: all route handlers and server data loaders
 * call these guards explicitly instead of scattering role checks or relying solely on DB RLS.
 */
export async function requireSession(): Promise<SessionPayload> {
    const session = await getServerSession();
    if (!session) {
        throw new UnauthorizedError('Please sign in to continue.');
    }
    return session;
}

export async function requireRole(allowedRoles: readonly UserRole[]): Promise<SessionPayload> {
    const session = await requireSession();
    if (!allowedRoles.includes(session.role)) {
        throw new ForbiddenError('Restricted to authorized roles.');
    }
    return session;
}

export function assertSelfOrAdmin(session: SessionPayload, targetEmail: string): void {
    if (session.role === 'admin') return;
    if (session.email.toLowerCase() !== targetEmail.toLowerCase()) {
        throw new ForbiddenError('You can only access your own records.');
    }
}
