import { NextResponse } from 'next/server';

export class AppError extends Error {
    public readonly statusCode: number;
    public readonly code: string;

    constructor(message: string, statusCode = 500, code = 'INTERNAL_ERROR') {
        super(message);
        this.name = 'AppError';
        this.statusCode = statusCode;
        this.code = code;
    }
}

export class ValidationError extends AppError {
    public readonly details?: Record<string, string>;

    constructor(message: string, details?: Record<string, string>) {
        super(message, 400, 'VALIDATION_ERROR');
        this.name = 'ValidationError';
        this.details = details;
    }
}

export class NotFoundError extends AppError {
    constructor(message = 'Resource not found') {
        super(message, 404, 'NOT_FOUND');
        this.name = 'NotFoundError';
    }
}

export class UnauthorizedError extends AppError {
    constructor(message = 'Authentication required') {
        super(message, 401, 'UNAUTHORIZED');
        this.name = 'UnauthorizedError';
    }
}

export class ForbiddenError extends AppError {
    constructor(message = 'You do not have permission to perform this action') {
        super(message, 403, 'FORBIDDEN');
        this.name = 'ForbiddenError';
    }
}

export class ConflictError extends AppError {
    constructor(message = 'Resource conflict') {
        super(message, 409, 'CONFLICT');
        this.name = 'ConflictError';
    }
}

export class ServiceUnavailableError extends AppError {
    constructor(message = 'Upstream service temporarily unavailable') {
        super(message, 503, 'SERVICE_UNAVAILABLE');
        this.name = 'ServiceUnavailableError';
    }
}

/**
 * Parses JSON safely and throws a clean ValidationError on malformed payloads.
 */
export async function parseJsonBody<T = unknown>(request: Request): Promise<T> {
    try {
        const body = await request.json();
        if (body === null || typeof body !== 'object' || Array.isArray(body)) {
            throw new ValidationError('Request body must be a JSON object.');
        }
        return body as T;
    } catch (error) {
        if (error instanceof ValidationError) {
            throw error;
        }
        throw new ValidationError('Invalid JSON payload.');
    }
}

/**
 * Maps internal/database errors to safe, client-facing responses without leaking raw error details.
 */
export function handleApiError(error: unknown, fallbackMessage = 'An unexpected error occurred.'): NextResponse {
    if (error instanceof ValidationError) {
        return NextResponse.json(
            { error: error.message, code: error.code, ...(error.details ? { details: error.details } : {}) },
            { status: error.statusCode }
        );
    }

    if (error instanceof AppError) {
        return NextResponse.json(
            { error: error.message, code: error.code },
            { status: error.statusCode }
        );
    }

    // Log raw error server-side only; never expose stack traces or raw DB/FS messages to clients.
    console.error('[API Error]', error);
    return NextResponse.json(
        { error: fallbackMessage, code: 'INTERNAL_ERROR' },
        { status: 500 }
    );
}
