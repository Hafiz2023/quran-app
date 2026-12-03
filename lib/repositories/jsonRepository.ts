import { promises as fs } from 'fs';
import path from 'path';

// Per-file write queue to avoid concurrent write corruption on JSON files.
const writeQueues = new Map<string, Promise<void>>();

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
            // Fallback on Windows file-lock contention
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

export class JsonRepository<T extends { id: number | string }> {
    private readonly filePath: string;

    constructor(fileName: string) {
        this.filePath = path.resolve(process.cwd(), 'data', fileName);
    }

    async readAll(): Promise<T[]> {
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

    async writeAll(items: T[]): Promise<void> {
        const previous = writeQueues.get(this.filePath) ?? Promise.resolve();
        const next = previous
            .catch(() => undefined)
            .then(async () => {
                await atomicWriteWithRetry(this.filePath, JSON.stringify(items, null, 2));
            });

        writeQueues.set(this.filePath, next);
        await next;
    }

    async findById(id: string): Promise<T | undefined> {
        const items = await this.readAll();
        return items.find((item) => String(item.id) === id);
    }
}
