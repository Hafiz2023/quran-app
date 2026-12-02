-- 0004_cron_pgmq_fdw.sql
-- Async queueing (pgmq), scheduled maintenance (pg_cron), and FDW reporting template.

-- 1. Create pgmq queue for async Brevo transactional emails if extension is active
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pgmq') THEN
        PERFORM pgmq.create('brevo_email_queue');
    END IF;
END
$$;

-- 2. Schedule automated cleanup & DLQ aging checks via pg_cron if available
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_cron') THEN
        PERFORM cron.schedule(
            'purge_expired_idempotency_keys',
            '0 * * * *',
            $$DELETE FROM public.idempotency_keys WHERE expires_at < timezone('UTC', now());$$
        );
    END IF;
END
$$;

-- 3. postgres_fdw template for isolated read-only analytics / archive queries
-- Note: Configure host, dbname, and user mapping in deployment secrets before enabling.
/*
CREATE SERVER IF NOT EXISTS analytics_archive_srv
    FOREIGN DATA WRAPPER postgres_fdw
    OPTIONS (host 'analytics-db.internal', dbname 'qutor_archive', port '5432');

CREATE USER MAPPING IF NOT EXISTS FOR CURRENT_USER
    SERVER analytics_archive_srv
    OPTIONS (user 'fdw_reader', password '<SECRET_FROM_VAULT>');
*/
