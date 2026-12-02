import { promises as fs } from 'fs';
import path from 'path';

// Per-file write queue to avoid concurrent write corruption on JSON files.
const writeQueues = new Map<string, Promise<void>>();

export class JsonRepository<T extends { id: number | string }> {
    private readonly filePath: string;

    constructor(fileName: string) {
        this.filePath = path.join(process.cwd(), 'data', fileName);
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
                await fs.mkdir(path.dirname(this.filePath), { recursive: true });
                const tempPath = `${this.filePath}.tmp`;
                await fs.writeFile(tempPath, JSON.stringify(items, null, 2), 'utf8');
                await fs.rename(tempPath, this.filePath);
            });

        writeQueues.set(this.filePath, next);
        await next;
    }

    async findById(id: string): Promise<T | undefined> {
        const items = await this.readAll();
        return items.find((item) => String(item.id) === id);
    }
}
