import postgres from 'postgres';
import { drizzle, type PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import * as schema from './schema';

type Database = PostgresJsDatabase<typeof schema>;

interface DatabaseConnection {
    url: string;
    client: ReturnType<typeof postgres>;
    db: Database;
}

const globalForDatabase = globalThis as typeof globalThis & {
    qutorDatabase?: DatabaseConnection;
};

export function getDatabase(): Database | null {
    if (
        process.env.QUTOR_FORCE_JSON === '1' ||
        process.env.NODE_ENV === 'test' ||
        process.argv.some((arg) => arg === '--test' || arg.endsWith('.test.ts'))
    ) {
        return null;
    }

    const url = process.env.DATABASE_URL?.trim();
    if (!url) return null;

    if (globalForDatabase.qutorDatabase?.url === url) {
        return globalForDatabase.qutorDatabase.db;
    }

    const client = postgres(url, {
        ssl: 'require',
        max: 10,
        idle_timeout: 20,
        connect_timeout: 10,
    });
    globalForDatabase.qutorDatabase = {
        url,
        client,
        db: drizzle(client, { schema }),
    };

    return globalForDatabase.qutorDatabase.db;
}
