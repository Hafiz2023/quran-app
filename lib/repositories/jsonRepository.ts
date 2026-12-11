import { promises as fs } from 'fs';
import path from 'path';
import { asc, desc, eq, notInArray, sql } from 'drizzle-orm';
import { getDatabase } from '@/lib/db/client';
import {
    DATA_TABLE_NAMES,
    platformSettings,
    storageTables,
    type DataTableName,
} from '@/lib/db/schema';

const writeQueues = new Map<string, Promise<void>>();
const seededTablesCache = new Set<string>();
const warnedTables = new Set<string>();

interface StorageRowPayload {
    id: string;
    label: string | null;
    ownerEmail: string | null;
    status: string | null;
    sortOrder: number;
    data: unknown;
    createdAt: string;
    updatedAt: string;
}

type Database = NonNullable<ReturnType<typeof getDatabase>>;

function warnOnce(key: string, message: string, error?: unknown): void {
    if (warnedTables.has(key)) return;
    warnedTables.add(key);
    const detail = error instanceof Error ? error.message : String(error ?? '');
    console.warn(`[DrizzleRepository:${key}] ${message}${detail ? ` (${detail})` : ''}`);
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

function getStorageTable(tableName: string) {
    if (!(DATA_TABLE_NAMES as readonly string[]).includes(tableName)) {
        throw new Error(`Unsupported database collection: ${tableName}`);
    }
    return storageTables[tableName as DataTableName];
}

function toStorageRow<T extends { id: number | string }>(
    item: T,
    index: number,
    nowIso: string
): StorageRowPayload {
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
        ownerEmail: rawEmail ? rawEmail.toLowerCase() : null,
        status: firstString(obj, ['status', 'feeStatus', 'outcome', 'disputeType']),
        sortOrder: index,
        data: item,
        createdAt: extractCreatedAt(obj, nowIso),
        updatedAt: nowIso,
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

async function isTableSeeded(database: Database, tableName: string): Promise<boolean> {
    if (seededTablesCache.has(tableName)) return true;
    const [row] = await database
        .select({ value: platformSettings.value })
        .from(platformSettings)
        .where(eq(platformSettings.key, `seed_table:${tableName}`))
        .limit(1);

    if (row?.value === true) {
        seededTablesCache.add(tableName);
        return true;
    }
    return false;
}

async function fetchAllRowsFromDatabase<T>(
    database: Database,
    tableName: string
): Promise<T[]> {
    const table = getStorageTable(tableName);
    const rows = await database
        .select({ data: table.data })
        .from(table)
        .orderBy(asc(table.sortOrder), desc(table.createdAt));

    return rows
        .map((row) => row.data)
        .filter((data) => data !== undefined && data !== null) as T[];
}

async function replaceRowsInDatabase<T extends { id: number | string }>(
    database: Database,
    tableName: string,
    items: T[],
    removeMissing = true
): Promise<void> {
    const table = getStorageTable(tableName);
    const nowIso = new Date().toISOString();
    const rows = items.map((item, index) => toStorageRow(item, index, nowIso));

    await database.transaction(async (transaction) => {
        const chunkSize = 200;
        for (let index = 0; index < rows.length; index += chunkSize) {
            const chunk = rows.slice(index, index + chunkSize);
            await transaction
                .insert(table)
                .values(chunk)
                .onConflictDoUpdate({
                    target: table.id,
                    set: {
                        label: sql`excluded.label`,
                        ownerEmail: sql`excluded.owner_email`,
                        status: sql`excluded.status`,
                        sortOrder: sql`excluded.sort_order`,
                        data: sql`excluded.data`,
                        createdAt: sql`excluded.created_at`,
                        updatedAt: sql`excluded.updated_at`,
                    },
                });
        }

        if (removeMissing) {
            if (rows.length > 0) {
                await transaction
                    .delete(table)
                    .where(notInArray(table.id, rows.map((row) => row.id)));
            } else {
                await transaction.delete(table);
            }
        }

        const updatedAt = new Date().toISOString();
        await transaction
            .insert(platformSettings)
            .values({
                key: `seed_table:${tableName}`,
                value: true,
                updatedBy: 'system-auto-seed',
                updatedAt,
            })
            .onConflictDoUpdate({
                target: platformSettings.key,
                set: { value: true, updatedBy: 'system-auto-seed', updatedAt },
            });
    });
    seededTablesCache.add(tableName);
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
        const database = getDatabase();
        if (!database) {
            return this.readLocalFile();
        }

        try {
            const rows = await fetchAllRowsFromDatabase<T>(database, this.tableName);
            if (rows.length > 0) return rows;
            if (await isTableSeeded(database, this.tableName)) return [];

            const localItems = await this.readLocalFile();
            await replaceRowsInDatabase(database, this.tableName, localItems);
            return localItems;
        } catch (error) {
            warnOnce(this.tableName, 'PostgreSQL read failed', error);
            throw error;
        }
    }

    async writeAll(items: T[]): Promise<void> {
        const queueKey = this.tableName;
        const previous = writeQueues.get(queueKey) ?? Promise.resolve();
        const next = previous
            .catch(() => undefined)
            .then(async () => {
                const database = getDatabase();
                if (database) {
                    try {
                        await replaceRowsInDatabase(database, this.tableName, items);
                        await this.writeLocalFile(items, true);
                        return;
                    } catch (error) {
                        warnOnce(this.tableName, 'PostgreSQL write failed', error);
                        throw error;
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

    async syncLocalFileToDatabase(): Promise<{ table: string; count: number }> {
        const database = getDatabase();
        if (!database) {
            throw new Error('DATABASE_URL is not configured for Drizzle.');
        }
        const localItems = await this.readLocalFile();
        await replaceRowsInDatabase(database, this.tableName, localItems);
        return { table: `qutor_data_${this.tableName}`, count: localItems.length };
    }

    async importLocalFileToDatabase(): Promise<{ table: string; count: number }> {
        const database = getDatabase();
        if (!database) {
            throw new Error('DATABASE_URL is not configured for Drizzle.');
        }
        const localItems = await this.readLocalFile();
        await replaceRowsInDatabase(database, this.tableName, localItems, false);
        return { table: `qutor_data_${this.tableName}`, count: localItems.length };
    }
}
