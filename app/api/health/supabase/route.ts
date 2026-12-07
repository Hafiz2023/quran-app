import { NextResponse } from 'next/server';
import { getServerSession } from '@/lib/auth/session';
import { getSupabaseAdminClient, getSupabaseConfig } from '@/lib/supabase/admin';

export async function GET() {
    const config = getSupabaseConfig();
    const session = await getServerSession();
    const isAdmin = session?.role === 'admin';

    if (!config.hasUrl || !config.hasPublishableKey) {
        return NextResponse.json({
            connected: false,
            tablesReady: false,
            storageMode: 'json-fallback',
            config: {
                urlConfigured: config.hasUrl,
                publishableKeyConfigured: config.hasPublishableKey,
                secretKeyConfigured: config.hasSecretKey,
            },
            message: 'Supabase URL or Publishable Key is missing in .env.local.',
        });
    }

    const adminClient = getSupabaseAdminClient();
    if (!adminClient) {
        return NextResponse.json({
            connected: false,
            tablesReady: false,
            storageMode: 'json-fallback',
            config: {
                urlConfigured: config.hasUrl,
                publishableKeyConfigured: config.hasPublishableKey,
                secretKeyConfigured: config.hasSecretKey,
            },
            message:
                'SUPABASE_SECRET_KEY is not set in .env.local. Add your Supabase Secret key (Project Settings -> API Keys) and run db/supabase_setup.sql in Supabase SQL Editor.',
        });
    }

    const { error } = await adminClient
        .from('platform_settings')
        .select('key')
        .limit(1);

    if (error) {
        const missingTable =
            error.code === 'PGRST205' ||
            error.message.includes('Could not find the table') ||
            error.message.includes('does not exist');

        if (!missingTable) {
            console.error('[Supabase Health Error]', {
                code: error.code,
                message: error.message,
            });
        }

        return NextResponse.json({
            connected: missingTable,
            tablesReady: false,
            storageMode: 'json-fallback',
            config: {
                urlConfigured: config.hasUrl,
                publishableKeyConfigured: config.hasPublishableKey,
                secretKeyConfigured: config.hasSecretKey,
            },
            message: missingTable
                ? 'Connected to Supabase, but tables are not created yet. Run db/supabase_setup.sql in Supabase SQL Editor.'
                : 'Unable to verify Supabase connection right now. Falling back to local storage.',
        });
    }

    let counts: Record<string, number> | undefined;
    if (isAdmin) {
        const keyTables = ['users', 'students', 'tutors', 'bookings', 'payments', 'books', 'leads'];
        counts = {};
        for (const tbl of keyTables) {
            const { count } = await adminClient
                .from(tbl)
                .select('id', { count: 'exact', head: true });
            counts[tbl] = count ?? 0;
        }
    }

    return NextResponse.json({
        connected: true,
        tablesReady: true,
        storageMode: 'supabase',
        config: {
            urlConfigured: config.hasUrl,
            publishableKeyConfigured: config.hasPublishableKey,
            secretKeyConfigured: config.hasSecretKey,
        },
        ...(counts ? { counts } : {}),
        message: 'Supabase PostgreSQL backend is connected and active.',
    });
}
