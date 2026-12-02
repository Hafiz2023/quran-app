-- 0001_extensions_and_utc.sql
-- Versioned baseline migration: extensions, schemas, and UTC timestamp triggers.

CREATE SCHEMA IF NOT EXISTS app_auth;
CREATE SCHEMA IF NOT EXISTS app_analytics;

-- Core cryptographic & observability extensions
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS pg_stat_statements;

-- Optional extensions (available on Supabase / PostgreSQL 15+ images)
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_available_extensions WHERE name = 'pg_jsonschema') THEN
        CREATE EXTENSION IF NOT EXISTS pg_jsonschema;
    END IF;
    IF EXISTS (SELECT 1 FROM pg_available_extensions WHERE name = 'pg_cron') THEN
        CREATE EXTENSION IF NOT EXISTS pg_cron;
    END IF;
    IF EXISTS (SELECT 1 FROM pg_available_extensions WHERE name = 'pgmq') THEN
        CREATE EXTENSION IF NOT EXISTS pgmq;
    END IF;
    IF EXISTS (SELECT 1 FROM pg_available_extensions WHERE name = 'postgres_fdw') THEN
        CREATE EXTENSION IF NOT EXISTS postgres_fdw;
    END IF;
END
$$;

-- Enforce UTC storage semantics and automatic updated_at stamping on all tables
CREATE OR REPLACE FUNCTION public.enforce_utc_timestamps()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    -- Normalize session timezone to UTC for deterministic trigger evaluation
    PERFORM set_config('TimeZone', 'UTC', true);

    IF TG_OP = 'INSERT' THEN
        IF NEW.created_at IS NULL THEN
            NEW.created_at := timezone('UTC', clock_timestamp());
        END IF;
    END IF;

    NEW.updated_at := timezone('UTC', clock_timestamp());
    RETURN NEW;
END;
$$;

-- Helper to convert an explicit local timestamp + IANA zone safely into UTC TIMESTAMPTZ
CREATE OR REPLACE FUNCTION public.to_utc_timestamptz(local_ts TIMESTAMP, source_tz TEXT)
RETURNS TIMESTAMPTZ
LANGUAGE sql
IMMUTABLE
AS $$
    SELECT (local_ts AT TIME ZONE COALESCE(NULLIF(source_tz, ''), 'UTC')) AT TIME ZONE 'UTC';
$$;
