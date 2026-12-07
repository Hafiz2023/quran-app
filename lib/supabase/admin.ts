import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { fetchWithTimeout } from '@/lib/http/fetchWithTimeout';

const SUPABASE_TIMEOUT_MS = 10_000;

function supabaseTimeoutFetch(
    input: RequestInfo | URL,
    init?: RequestInit
): Promise<Response> {
    return fetchWithTimeout(input, { ...init, timeoutMs: SUPABASE_TIMEOUT_MS });
}

let cachedAdminClient: SupabaseClient | null = null;
let cachedCacheKey = '';

export function isTestEnvironment(): boolean {
    if (process.env.QUTOR_FORCE_JSON === '1') return true;
    if (process.env.NODE_ENV === 'test') return true;
    return process.argv.some((arg) => arg === '--test' || arg.endsWith('.test.ts'));
}

export function getSupabaseConfig() {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? '';
    const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ?? '';
    const secretKey =
        process.env.SUPABASE_SECRET_KEY?.trim() ||
        process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
        '';

    return {
        url,
        publishableKey,
        secretKey,
        hasUrl: Boolean(url),
        hasPublishableKey: Boolean(publishableKey),
        hasSecretKey: Boolean(secretKey),
    };
}

/**
 * Returns a server-only Supabase client authenticated with SUPABASE_SECRET_KEY
 * (or SUPABASE_SERVICE_ROLE_KEY). Returns null in test runs or when env keys
 * are not configured so repositories safely fall back to local JSON storage.
 */
export function getSupabaseAdminClient(): SupabaseClient | null {
    if (isTestEnvironment()) return null;

    const { url, secretKey } = getSupabaseConfig();
    if (!url || !secretKey) return null;

    const cacheKey = `${url}:${secretKey.slice(0, 12)}`;
    if (cachedAdminClient && cachedCacheKey === cacheKey) {
        return cachedAdminClient;
    }

    cachedAdminClient = createClient(url, secretKey, {
        global: {
            fetch: supabaseTimeoutFetch,
        },
        auth: {
            persistSession: false,
            autoRefreshToken: false,
            detectSessionInUrl: false,
        },
    });
    cachedCacheKey = cacheKey;
    return cachedAdminClient;
}

/**
 * Creates a read-only diagnostic client using the public/publishable key.
 */
export function getSupabasePublishableClient(): SupabaseClient | null {
    const { url, publishableKey } = getSupabaseConfig();
    if (!url || !publishableKey) return null;

    return createClient(url, publishableKey, {
        global: {
            fetch: supabaseTimeoutFetch,
        },
        auth: {
            persistSession: false,
            autoRefreshToken: false,
            detectSessionInUrl: false,
        },
    });
}
