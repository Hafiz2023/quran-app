import crypto from 'crypto';
import { ConflictError } from '@/lib/errors';
import { JsonRepository } from '@/lib/repositories/jsonRepository';

export interface IdempotencyRecord {
    id: string;
    scope: string;
    requestHash: string;
    statusCode: number;
    responseBody: unknown;
    expiresAt: string;
    createdAt: string;
}

const idempotencyRepo = new JsonRepository<IdempotencyRecord>('idempotency.json');
const TTL_MS = 24 * 60 * 60 * 1000;
const inFlightRequests = new Map<
    string,
    {
        requestHash: string;
        promise: Promise<{ statusCode: number; body: unknown; replayed: boolean }>;
    }
>();

export function hashRequestPayload(payload: unknown): string {
    return crypto.createHash('sha256').update(JSON.stringify(payload ?? {})).digest('hex');
}

export async function runWithIdempotency<T>(
    key: string | null | undefined,
    scope: string,
    payload: unknown,
    handler: () => Promise<{ statusCode: number; body: T }>
): Promise<{ statusCode: number; body: T; replayed: boolean }> {
    const normalizedKey = key?.trim();
    if (!normalizedKey) {
        const result = await handler();
        return { statusCode: result.statusCode, body: result.body, replayed: false };
    }

    const compositeId = `${scope}:${normalizedKey}`;
    const requestHash = hashRequestPayload(payload);
    const pending = inFlightRequests.get(compositeId);
    if (pending) {
        if (pending.requestHash !== requestHash) {
            throw new ConflictError('Idempotency key reused with a different request payload.');
        }
        const result = await pending.promise;
        return { ...result, body: result.body as T, replayed: true };
    }

    const operation = (async () => {
        const now = Date.now();
        const records = await idempotencyRepo.readAll();
        const active = records.filter((r) => Date.parse(r.expiresAt) > now);
        const existing = active.find((r) => r.id === compositeId);

        if (existing) {
            if (existing.requestHash !== requestHash) {
                throw new ConflictError('Idempotency key reused with a different request payload.');
            }
            return {
                statusCode: existing.statusCode,
                body: existing.responseBody as T,
                replayed: true,
            };
        }

        const fresh = await handler();
        const entry: IdempotencyRecord = {
            id: compositeId,
            scope,
            requestHash,
            statusCode: fresh.statusCode,
            responseBody: fresh.body,
            createdAt: new Date(now).toISOString(),
            expiresAt: new Date(now + TTL_MS).toISOString(),
        };

        await idempotencyRepo.writeAll([entry, ...active]);
        return { statusCode: fresh.statusCode, body: fresh.body, replayed: false };
    })();

    inFlightRequests.set(compositeId, { requestHash, promise: operation });
    try {
        return await operation;
    } finally {
        if (inFlightRequests.get(compositeId)?.promise === operation) {
            inFlightRequests.delete(compositeId);
        }
    }
}
