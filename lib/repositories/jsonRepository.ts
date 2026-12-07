import { promises as fs } from 'fs';
import path from 'path';
import type { SupabaseClient } from '@supabase/supabase-js';
import { getSupabaseAdminClient } from '@/lib/supabase/admin';

// Per-resource write queue to avoid concurrent write corruption.
const writeQueues = new Map<string, Promise<void>>();
const seededTablesCache = new Set<string>();
const warnedTables = new Set<string>();

interface SupabaseRowPayload {
    id: string;
    label: string | null;
    owner_email: string | null;
    status: string | null;
    sort_order: number;
    data: unknown;
    created_at: string;
    updated_at: string;
}

function warnOnce(key: string, message: string, error?: unknown): void {
    if (warnedTables.has(key)) return;
    warnedTables.add(key);
    const detail = error instanceof Error ? error.message : String(error ?? '');
    console.warn(`[SupabaseRepository:${key}] ${message}${detail ? ` (${detail})` : ''}`);
}

function asRecord(value: unknown): Record<string, unknown> {
    return typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : {};
}

function firstString(obj: Record<string, unknown>, keys: string[]): string | null {
    for (const key of keys) {
        const val = obj[key];
        if (typeof val === 'string' && val.trim()) {
            return val.trim().slice(0, 240);
        }
    }
    return null;
}

function extractCreatedAt(obj: Record<string, unknown>, fallbackIso: string): string {
    const candidate = firstString(obj, ['createdAt', 'uploadedAt', 'subscribedAt', 'updatedAt']);
    if (candidate && Number.isFinite(Date.parse(candidate))) {
        return new Date(candidate).toISOString();
    }
    return fallbackIso;
}

function toSupabaseRow<T extends { id: number | string }>(item: T, index: number, nowIso: string): SupabaseRowPayload {
    const obj = asRecord(item);
    const rawEmail = firstString(obj, [
        'email',
        'studentEmail',
        'tutorEmail',
        'recipientEmail',
        'userEmail',
        'actorEmail',
    ]);

    return {
        id: String(item.id),
        label: firstString(obj, [
            'name',
            'fullName',
            'title',
            'sender',
            'studentName',
            'tutorName',
            'bookingRef',
            'serialNumber',
            'receiptNumber',
            'payoutRef',
            'action',
        ]),
        owner_email: rawEmail ? rawEmail.toLowerCase() : null,
        status: firstString(obj, ['status', 'feeStatus', 'outcome', 'disputeType']),
        sort_order: index,
        data: item,
        created_at: extractCreatedAt(obj, nowIso),
        updated_at: nowIso,
    };
}

async function atomicWriteWithRetry(filePath: string, payload: string): Promise<void> {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    const tempPath = `${filePath}.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2, 6)}.tmp`;
    await fs.writeFile(tempPath, payload, 'utf8');

    for (let attempt = 0; attempt < 5; attempt += 1) {
        try {
            await fs.rename(tempPath, filePath);
            return;
        } catch (err: unknown) {
            const code = (err as NodeJS.ErrnoException)?.code;
            if ((code === 'EPERM' || code === 'EBUSY' || code === 'EACCES') && attempt < 4) {
                await new Promise((resolve) => setTimeout(resolve, 15 * (attempt + 1)));
                continue;
            }
            if (code === 'EPERM' || code === 'EBUSY' || code === 'EACCES') {
                await fs.writeFile(filePath, payload, 'utf8');
                await fs.unlink(tempPath).catch(() => undefined);
                return;
            }
            await fs.unlink(tempPath).catch(() => undefined);
            throw err;
        }
    }
}

async function isTableSeeded(supabase: SupabaseClient, tableName: string): Promise<boolean> {
    if (seededTablesCache.has(tableName)) return true;
    const { data, error } = await supabase
        .from('platform_settings')
        .select('value')
        .eq('key', `seed_table:${tableName}`)
        .maybeSingle();

    if (!error && data?.value === true) {
        seededTablesCache.add(tableName);
        return true;
    }
    return false;
}

async function markTableSeeded(supabase: SupabaseClient, tableName: string): Promise<void> {
    seededTablesCache.add(tableName);
    await supabase
        .from('platform_settings')
        .upsert(
            {
                key: `seed_table:${tableName}`,
                value: true,
                updated_by: 'system-auto-seed',
                updated_at: new Date().toISOString(),
            },
            { onConflict: 'key' }
        );
}

async function fetchAllRowsFromSupabase<T>(
    supabase: SupabaseClient,
    tableName: string
): Promise<T[]> {
    const pageSize = 1000;
    const results: T[] = [];
    let offset = 0;

    while (true) {
        const { data, error } = await supabase
            .from(tableName)
            .select('data')
            .order('sort_order', { ascending: true })
            .order('created_at', { ascending: false })
            .range(offset, offset + pageSize - 1);

        if (error) {
            throw new Error(error.message);
        }

        const batch = (data ?? []) as Array<{ data: T }>;
        for (const row of batch) {
            if (row?.data !== undefined && row?.data !== null) {
                results.push(row.data);
            }
        }

        if (batch.length < pageSize) {
            break;
        }
        offset += pageSize;
    }

    return results;
}

async function replaceRowsInSupabase<T extends { id: number | string }>(
    supabase: SupabaseClient,
    tableName: string,
    items: T[]
): Promise<void> {
    const nowIso = new Date().toISOString();
    const rows = items.map((item, idx) => toSupabaseRow(item, idx, nowIso));

    // Fetch current IDs to delete any items removed from the collection.
    const existingIds: string[] = [];
    let offset = 0;
    const pageSize = 1000;
    while (true) {
        const { data, error } = await supabase
            .from(tableName)
            .select('id')
            .range(offset, offset + pageSize - 1);

        if (error) {
            throw new Error(error.message);
        }

        const batch = (data ?? []) as Array<{ id: string }>;
        for (const row of batch) {
            existingIds.push(String(row.id));
        }
        if (batch.length < pageSize) break;
        offset += pageSize;
    }

    const chunkSize = 200;
    for (let i = 0; i < rows.length; i += chunkSize) {
        const chunk = rows.slice(i, i + chunkSize);
        const { error } = await supabase.from(tableName).upsert(chunk, { onConflict: 'id' });
        if (error) {
            throw new Error(error.message);
        }
    }

    const nextIds = new Set(rows.map((r) => r.id));
    const removedIds = existingIds.filter((id) => !nextIds.has(id));
    for (let i = 0; i < removedIds.length; i += chunkSize) {
        const chunk = removedIds.slice(i, i + chunkSize);
        const { error } = await supabase.from(tableName).delete().in('id', chunk);
        if (error) {
            throw new Error(error.message);
        }
    }
}

export class JsonRepository<T extends { id: number | string }> {
    private readonly filePath: string;
    readonly tableName: string;

    constructor(fileName: string) {
        this.filePath = path.resolve(process.cwd(), 'data', fileName);
        this.tableName = fileName.replace(/\.json$/i, '');
    }

    private async readLocalFile(): Promise<T[]> {
        try {
            const raw = await fs.readFile(this.filePath, 'utf8');
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? (parsed as T[]) : [];
        } catch (error: unknown) {
            if ((error as NodeJS.ErrnoException)?.code === 'ENOENT') {
                return [];
            }
            throw error;
        }
    }

    private async writeLocalFile(items: T[], ignoreReadOnly = false): Promise<void> {
        try {
            await atomicWriteWithRetry(this.filePath, JSON.stringify(items, null, 2));
        } catch (error: unknown) {
            if (ignoreReadOnly) return;
            throw error;
        }
    }

    async readAll(): Promise<T[]> {
        const supabase = getSupabaseAdminClient();
        if (!supabase) {
            return this.readLocalFile();
        }

        try {
            const rows = await fetchAllRowsFromSupabase<T>(supabase, this.tableName);
            if (rows.length > 0) {
                return rows;
            }

            // One-time auto-seed from local JSON starter data when Supabase table is empty
            const alreadySeeded = await isTableSeeded(supabase, this.tableName);
            if (!alreadySeeded) {
                const localItems = await this.readLocalFile();
                if (localItems.length > 0) {
                    await replaceRowsInSupabase(supabase, this.tableName, localItems);
                    await markTableSeeded(supabase, this.tableName);
                    return localItems;
                }
                await markTableSeeded(supabase, this.tableName);
            }

            return [];
        } catch (error) {
            warnOnce(this.tableName, 'Falling back to local JSON read', error);
            return this.readLocalFile();
        }
    }

    async writeAll(items: T[]): Promise<void> {
        const queueKey = this.tableName;
        const previous = writeQueues.get(queueKey) ?? Promise.resolve();
        const next = previous
            .catch(() => undefined)
            .then(async () => {
                const supabase = getSupabaseAdminClient();
                if (supabase) {
                    try {
                        await replaceRowsInSupabase(supabase, this.tableName, items);
                        await markTableSeeded(supabase, this.tableName).catch(() => undefined);
                        await this.writeLocalFile(items, true);
                        return;
                    } catch (error) {
                        warnOnce(this.tableName, 'Falling back to local JSON write', error);
                    }
                }
                await this.writeLocalFile(items, false);
            });

        writeQueues.set(queueKey, next);
        await next;
    }

    async findById(id: string): Promise<T | undefined> {
        const items = await this.readAll();
        return items.find((item) => String(item.id) === id);
    }

    /**
     * Pushes all local JSON records for this collection into Supabase.
     * Used by the admin Supabase sync endpoint.
     */
    async syncLocalFileToSupabase(): Promise<{ table: string; count: number }> {
        const supabase = getSupabaseAdminClient();
        if (!supabase) {
            throw new Error('Supabase server client is not configured (missing URL or SUPABASE_SECRET_KEY).');
        }
        const localItems = await this.readLocalFile();
        await replaceRowsInSupabase(supabase, this.tableName, localItems);
        await markTableSeeded(supabase, this.tableName);
        return { table: this.tableName, count: localItems.length };
    }
}
