-- Qutor Online Quran Academy — Complete Supabase Backend Setup SQL
-- Run this script once in your Supabase Dashboard -> SQL Editor -> New Query -> Run.
-- It creates all 24 backend persistence tables with UTC timestamps, indexes, and Row Level Security (RLS).

CREATE OR REPLACE FUNCTION public.qutor_stamp_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at := timezone('UTC', clock_timestamp());
    RETURN NEW;
END;
$$;

DO $$
DECLARE
    tbl TEXT;
    tables TEXT[] := ARRAY[
        'qutor_data_users',
        'qutor_data_students',
        'qutor_data_tutors',
        'qutor_data_leads',
        'qutor_data_bookings',
        'qutor_data_messages',
        'qutor_data_newsletter',
        'qutor_data_subscription_plans',
        'qutor_data_subscriptions',
        'qutor_data_payments',
        'qutor_data_fee_vouchers',
        'qutor_data_replacement_history',
        'qutor_data_tutor_leaves',
        'qutor_data_salary_deductions',
        'qutor_data_salary_payouts',
        'qutor_data_salary_disputes',
        'qutor_data_books',
        'qutor_data_book_activity',
        'qutor_data_exams',
        'qutor_data_notifications',
        'qutor_data_audit_logs',
        'qutor_data_error_logs',
        'qutor_data_idempotency',
        'qutor_data_email_dlq'
    ];
BEGIN
    FOREACH tbl IN ARRAY tables
    LOOP
        EXECUTE format(
            'CREATE TABLE IF NOT EXISTS public.%I (
                id TEXT PRIMARY KEY,
                label TEXT NULL,
                owner_email TEXT NULL,
                status TEXT NULL,
                sort_order INT NOT NULL DEFAULT 0,
                data JSONB NOT NULL,
                created_at TIMESTAMPTZ NOT NULL DEFAULT timezone(''UTC'', now()),
                updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone(''UTC'', now())
            );',
            tbl
        );

        EXECUTE format(
            'CREATE INDEX IF NOT EXISTS %I ON public.%I (sort_order ASC, created_at DESC);',
            'idx_' || tbl || '_sort',
            tbl
        );

        EXECUTE format(
            'CREATE INDEX IF NOT EXISTS %I ON public.%I (owner_email) WHERE owner_email IS NOT NULL;',
            'idx_' || tbl || '_owner_email',
            tbl
        );

        EXECUTE format(
            'DROP TRIGGER IF EXISTS %I ON public.%I;',
            'trg_' || tbl || '_updated_at',
            tbl
        );

        EXECUTE format(
            'CREATE TRIGGER %I BEFORE UPDATE ON public.%I
             FOR EACH ROW EXECUTE FUNCTION public.qutor_stamp_updated_at();',
            'trg_' || tbl || '_updated_at',
            tbl
        );

        -- Defense-in-depth: enable RLS so public anon keys cannot read private records directly.
        -- Server-side Drizzle connections use the DATABASE_URL credentials.
        EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', tbl);
    END LOOP;
END
$$;

-- Singleton & system metadata table (platform settings + seed markers)
CREATE TABLE IF NOT EXISTS public.platform_settings (
    key TEXT PRIMARY KEY,
    value JSONB NOT NULL,
    updated_by TEXT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('UTC', now())
);

DROP TRIGGER IF EXISTS trg_platform_settings_updated_at ON public.platform_settings;
CREATE TRIGGER trg_platform_settings_updated_at
    BEFORE UPDATE ON public.platform_settings
    FOR EACH ROW EXECUTE FUNCTION public.qutor_stamp_updated_at();

ALTER TABLE public.platform_settings ENABLE ROW LEVEL SECURITY;
