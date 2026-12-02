-- 0002_core_relational_schema.sql
-- Normalized relational tables with CHECK constraints, INTERVAL durations,
-- explicit foreign keys, idempotency, email outbox, and Dead Letter Queue (DLQ).

CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('student', 'tutor', 'admin')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('UTC', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('UTC', now()),
    archived_at TIMESTAMPTZ NULL
);

CREATE TABLE IF NOT EXISTS public.tutors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NULL REFERENCES public.users(id) ON DELETE SET NULL,
    serial_number TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    country TEXT NOT NULL DEFAULT 'Global',
    phone_number TEXT NULL,
    specialization TEXT NULL,
    hourly_rate_cents BIGINT NOT NULL DEFAULT 1500 CHECK (hourly_rate_cents >= 0),
    rating NUMERIC(3, 2) NOT NULL DEFAULT 0.00 CHECK (rating >= 0 AND rating <= 5),
    status TEXT NOT NULL DEFAULT 'Pending Approval' CHECK (status IN ('Active', 'Pending Approval', 'Inactive')),
    invite_status TEXT NOT NULL DEFAULT 'Not Invited' CHECK (invite_status IN ('Not Invited', 'Invited', 'Accepted', 'Failed (DLQ)')),
    invited_at TIMESTAMPTZ NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('UTC', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('UTC', now()),
    archived_at TIMESTAMPTZ NULL
);

CREATE TABLE IF NOT EXISTS public.students (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NULL REFERENCES public.users(id) ON DELETE SET NULL,
    serial_number TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    course TEXT NOT NULL DEFAULT 'Not Assigned',
    phone_number TEXT NULL,
    assigned_tutor_id UUID NULL REFERENCES public.tutors(id) ON DELETE SET NULL,
    preferred_time_slot TEXT NULL,
    session_duration INTERVAL NOT NULL DEFAULT INTERVAL '60 minutes' CHECK (session_duration > INTERVAL '0 minutes'),
    fee_amount_cents BIGINT NOT NULL DEFAULT 8500 CHECK (fee_amount_cents >= 0),
    fee_status TEXT NOT NULL DEFAULT 'Unpaid' CHECK (fee_status IN ('Paid', 'Unpaid')),
    fee_paid_at TIMESTAMPTZ NULL,
    status TEXT NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive', 'Pending', 'Review')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('UTC', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('UTC', now()),
    archived_at TIMESTAMPTZ NULL
);

CREATE TABLE IF NOT EXISTS public.leads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lead_ref TEXT NOT NULL UNIQUE,
    user_id UUID NULL REFERENCES public.users(id) ON DELETE SET NULL,
    submitted_role TEXT NOT NULL CHECK (submitted_role IN ('student', 'tutor')),
    role_confirmed BOOLEAN NOT NULL CHECK (role_confirmed = TRUE),
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone_number TEXT NULL,
    course TEXT NULL,
    selected_tutor_id UUID NULL REFERENCES public.tutors(id) ON DELETE SET NULL,
    scheduled_start TIMESTAMPTZ NULL,
    duration INTERVAL NOT NULL DEFAULT INTERVAL '60 minutes' CHECK (duration > INTERVAL '0 minutes'),
    source TEXT NOT NULL DEFAULT 'web_form' CHECK (source IN ('signup', 'book_trial', 'contact', 'web_form')),
    status TEXT NOT NULL DEFAULT 'New' CHECK (status IN ('New', 'Contacted', 'Confirmed', 'Archived')),
    idempotency_key TEXT NULL UNIQUE,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('UTC', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('UTC', now()),
    archived_at TIMESTAMPTZ NULL
);

-- Optional pg_jsonschema validation for lead metadata when extension is installed
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_jsonschema') THEN
        ALTER TABLE public.leads
            DROP CONSTRAINT IF EXISTS leads_metadata_schema_chk;
        ALTER TABLE public.leads
            ADD CONSTRAINT leads_metadata_schema_chk
            CHECK (
                jsonb_matches_schema(
                    '{
                        "type": "object",
                        "properties": {
                            "timezone": { "type": "string", "maxLength": 64 },
                            "plan": { "type": "string", "maxLength": 80 },
                            "notes": { "type": "string", "maxLength": 1000 }
                        },
                        "additionalProperties": true
                    }'::json,
                    metadata
                )
            );
    END IF;
END
$$;

CREATE TABLE IF NOT EXISTS public.tutor_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tutor_id UUID NOT NULL REFERENCES public.tutors(id) ON DELETE RESTRICT,
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE RESTRICT,
    started_at TIMESTAMPTZ NOT NULL,
    duration INTERVAL NOT NULL CHECK (duration > INTERVAL '0 minutes' AND duration <= INTERVAL '8 hours'),
    hourly_rate_cents BIGINT NOT NULL CHECK (hourly_rate_cents >= 0),
    payout_status TEXT NOT NULL DEFAULT 'Pending' CHECK (payout_status IN ('Pending', 'Paid')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('UTC', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('UTC', now()),
    archived_at TIMESTAMPTZ NULL
);

CREATE TABLE IF NOT EXISTS public.idempotency_keys (
    idempotency_key TEXT PRIMARY KEY,
    scope TEXT NOT NULL,
    request_hash TEXT NOT NULL,
    response_status INT NOT NULL,
    response_body JSONB NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('UTC', now())
);

CREATE TABLE IF NOT EXISTS public.email_dlq (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    provider TEXT NOT NULL DEFAULT 'brevo' CHECK (provider IN ('brevo')),
    recipient_email TEXT NOT NULL,
    template_type TEXT NOT NULL CHECK (template_type IN ('tutor_invite', 'lead_confirmation')),
    payload JSONB NOT NULL,
    idempotency_key TEXT NOT NULL,
    attempt_count INT NOT NULL DEFAULT 1 CHECK (attempt_count >= 1),
    last_error TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Failed' CHECK (status IN ('Failed', 'Retrying', 'Resolved')),
    next_retry_at TIMESTAMPTZ NOT NULL DEFAULT timezone('UTC', now() + INTERVAL '5 minutes'),
    resolved_at TIMESTAMPTZ NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('UTC', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('UTC', now())
);

-- Attach UTC enforcement triggers
DO $$
DECLARE
    tbl TEXT;
BEGIN
    FOREACH tbl IN ARRAY ARRAY['users', 'tutors', 'students', 'leads', 'tutor_sessions', 'email_dlq']
    LOOP
        EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_utc ON public.%I;', tbl, tbl);
        EXECUTE format(
            'CREATE TRIGGER trg_%I_utc BEFORE INSERT OR UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.enforce_utc_timestamps();',
            tbl,
            tbl
        );
    END LOOP;
END
$$;
