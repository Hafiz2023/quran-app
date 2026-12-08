import { count } from 'drizzle-orm';
import { NextResponse } from 'next/server';
import { getServerSession } from '@/lib/auth/session';
import { getDatabase } from '@/lib/db/client';
import { platformSettings, storageTables, type DataTableName } from '@/lib/db/schema';

function getErrorCode(error: unknown): string | undefined {
    if (typeof error !== 'object' || error === null || !('code' in error)) return undefined;
    return typeof error.code === 'string' ? error.code : undefined;
}

export async function GET() {
    const databaseUrlConfigured = Boolean(process.env.DATABASE_URL?.trim());
    const session = await getServerSession();
    const isAdmin = session?.role === 'admin';
    const database = getDatabase();

    if (!database) {
        return NextResponse.json({
            connected: false,
            tablesReady: false,
            storageMode: 'json-fallback',
            config: { databaseUrlConfigured },
            message: 'DATABASE_URL is missing in .env.local. Configure the Supabase PostgreSQL connection string.',
        });
    }

    try {
        await database.select({ key: platformSettings.key }).from(platformSettings).limit(1);
    } catch (error) {
        const missingTable = getErrorCode(error) === '42P01';
        if (!missingTable) {
            console.error('[Database Health Error]', {
                code: getErrorCode(error),
                message: error instanceof Error ? error.message : 'Unknown database error',
            });
        }

        return NextResponse.json({
            connected: missingTable,
            tablesReady: false,
            storageMode: 'json-fallback',
            config: { databaseUrlConfigured },
            message: missingTable
                ? 'Connected to PostgreSQL, but the application tables are not created. Run the database setup/migrations.'
                : 'Unable to verify the PostgreSQL connection. JSON fallback is active.',
        });
    }

    let counts: Record<string, number> | undefined;
    if (isAdmin) {
        const countTables: DataTableName[] = [
            'users',
            'students',
            'tutors',
            'bookings',
            'payments',
            'books',
            'leads',
        ];
        counts = {};
        for (const tableName of countTables) {
            const [result] = await database
                .select({ count: count() })
                .from(storageTables[tableName]);
            counts[tableName] = result?.count ?? 0;
        }
    }

    return NextResponse.json({
        connected: true,
        tablesReady: true,
        storageMode: 'postgres',
        config: { databaseUrlConfigured },
        ...(counts ? { counts } : {}),
        message: 'PostgreSQL database is connected through Drizzle ORM.',
    });
}
