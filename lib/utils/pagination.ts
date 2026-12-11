export interface CursorPage<T> {
    items: T[];
    nextCursor: string | null;
    hasMore: boolean;
    totalCount: number;
}

interface CursorPayload {
    createdAt: string;
    id: string;
}

function encodeCursor(payload: CursorPayload): string {
    return Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
}

function decodeCursor(cursor: string | null | undefined): CursorPayload | null {
    if (!cursor) return null;
    try {
        const parsed = JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8'));
        if (typeof parsed?.createdAt === 'string' && typeof parsed?.id === 'string') {
            return parsed;
        }
        return null;
    } catch {
        return null;
    }
}

/**
 * Keyset pagination over an in-memory collection ordered by (createdAt DESC, id DESC).
 * This bounds the returned page, but callers still load and sort the full collection.
 */
export function paginateByCursor<T extends { id: string | number; createdAt?: string }>(
    records: T[],
    options: { cursor?: string | null; limit?: number } = {}
): CursorPage<T> {
    const limit = Math.min(Math.max(options.limit ?? 20, 1), 100);

    const sorted = [...records].sort((a, b) => {
        const timeA = Date.parse(a.createdAt ?? '') || 0;
        const timeB = Date.parse(b.createdAt ?? '') || 0;
        if (timeB !== timeA) return timeB - timeA;
        return String(b.id).localeCompare(String(a.id));
    });

    const decoded = decodeCursor(options.cursor);
    let startIndex = 0;

    if (decoded) {
        const cursorTime = Date.parse(decoded.createdAt) || 0;
        startIndex = sorted.findIndex((item) => {
            const itemTime = Date.parse(item.createdAt ?? '') || 0;
            if (itemTime < cursorTime) return true;
            if (itemTime === cursorTime && String(item.id) < decoded.id) return true;
            return false;
        });
        if (startIndex === -1) {
            return { items: [], nextCursor: null, hasMore: false, totalCount: sorted.length };
        }
    }

    const slice = sorted.slice(startIndex, startIndex + limit);
    const hasMore = startIndex + limit < sorted.length;
    const last = slice[slice.length - 1];
    const nextCursor =
        hasMore && last
            ? encodeCursor({
                  createdAt: last.createdAt ?? new Date(0).toISOString(),
                  id: String(last.id),
              })
            : null;

    return {
        items: slice,
        nextCursor,
        hasMore,
        totalCount: sorted.length,
    };
}
