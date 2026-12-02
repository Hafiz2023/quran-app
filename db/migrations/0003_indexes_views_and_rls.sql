-- 0003_indexes_views_and_rls.sql
-- Partial indexes, cursor pagination indexes, security-invoker views,
-- isolated authorization helpers, and defense-in-depth RLS policies.

-- 1. Cursor pagination & foreign-key indexes
CREATE INDEX IF NOT EXISTS idx_students_cursor_active
    ON public.students (created_at DESC, id DESC)
    WHERE archived_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_students_unpaid_partial
    ON public.students (fee_status, created_at DESC)
    WHERE archived_at IS NULL AND fee_status = 'Unpaid';

CREATE INDEX IF NOT EXISTS idx_students_assigned_tutor
    ON public.students (assigned_tutor_id)
    WHERE archived_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_tutors_cursor_active
    ON public.tutors (created_at DESC, id DESC)
    WHERE archived_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_tutors_pending_partial
    ON public.tutors (status, created_at DESC)
    WHERE archived_at IS NULL AND status = 'Pending Approval';

CREATE INDEX IF NOT EXISTS idx_leads_cursor_active
    ON public.leads (created_at DESC, id DESC)
    WHERE archived_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_leads_user_role
    ON public.leads (user_id, submitted_role, created_at DESC)
    WHERE archived_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_tutor_sessions_tutor_period
    ON public.tutor_sessions (tutor_id, started_at DESC)
    WHERE archived_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_email_dlq_unresolved_partial
    ON public.email_dlq (next_retry_at ASC)
    WHERE resolved_at IS NULL;

-- 2. Views filtering archived records (with security_invoker = true)
CREATE OR REPLACE VIEW public.active_students_v
WITH (security_invoker = true) AS
SELECT
    s.id,
    s.user_id,
    s.serial_number,
    s.full_name,
    s.email,
    s.course,
    s.assigned_tutor_id,
    t.full_name AS assigned_tutor_name,
    s.preferred_time_slot,
    s.session_duration,
    s.fee_amount_cents,
    s.fee_status,
    s.fee_paid_at,
    s.status,
    s.created_at
FROM public.students s
LEFT JOIN public.tutors t
    ON t.id = s.assigned_tutor_id
    AND t.archived_at IS NULL
WHERE s.archived_at IS NULL;

CREATE OR REPLACE VIEW public.active_tutors_v
WITH (security_invoker = true) AS
SELECT
    t.id,
    t.user_id,
    t.serial_number,
    t.full_name,
    t.email,
    t.country,
    t.hourly_rate_cents,
    t.rating,
    t.status,
    t.invite_status,
    t.invited_at,
    COUNT(*) FILTER (WHERE s.id IS NOT NULL) AS active_student_count,
    t.created_at
FROM public.tutors t
LEFT JOIN public.students s
    ON s.assigned_tutor_id = t.id
    AND s.archived_at IS NULL
WHERE t.archived_at IS NULL
GROUP BY t.id;

-- Relational SQL aggregation for Admin Fee Summary (Paid vs Unpaid) using COUNT(*)
CREATE OR REPLACE VIEW public.admin_fee_summary_v
WITH (security_invoker = true) AS
SELECT
    COUNT(*) AS total_students,
    COUNT(*) FILTER (WHERE fee_status = 'Paid') AS paid_students_count,
    COUNT(*) FILTER (WHERE fee_status = 'Unpaid') AS unpaid_students_count,
    COALESCE(SUM(fee_amount_cents) FILTER (WHERE fee_status = 'Paid'), 0) AS paid_total_cents,
    COALESCE(SUM(fee_amount_cents) FILTER (WHERE fee_status = 'Unpaid'), 0) AS unpaid_total_cents
FROM public.students
WHERE archived_at IS NULL;

-- Relational SQL aggregation for Tutor Salary by hours & period
CREATE OR REPLACE VIEW public.admin_tutor_salary_v
WITH (security_invoker = true) AS
SELECT
    t.id AS tutor_id,
    t.serial_number,
    t.full_name AS tutor_name,
    t.email,
    t.hourly_rate_cents,
    COUNT(*) FILTER (WHERE ts.id IS NOT NULL) AS session_count,
    COALESCE(SUM(EXTRACT(EPOCH FROM ts.duration) / 3600.0), 0)::NUMERIC(10, 2) AS total_hours,
    COALESCE(
        SUM((EXTRACT(EPOCH FROM ts.duration) / 3600.0) * ts.hourly_rate_cents),
        0
    )::BIGINT AS total_salary_cents
FROM public.tutors t
LEFT JOIN public.tutor_sessions ts
    ON ts.tutor_id = t.id
    AND ts.archived_at IS NULL
WHERE t.archived_at IS NULL
GROUP BY t.id;

-- 3. Isolated Authorization Functions (never duplicate auth rules across queries)
CREATE OR REPLACE FUNCTION app_auth.current_user_id()
RETURNS UUID
LANGUAGE sql
STABLE
AS $$
    SELECT NULLIF(current_setting('app.current_user_id', true), '')::UUID;
$$;

CREATE OR REPLACE FUNCTION app_auth.current_role()
RETURNS TEXT
LANGUAGE sql
STABLE
AS $$
    SELECT COALESCE(NULLIF(current_setting('app.current_role', true), ''), 'anonymous');
$$;

CREATE OR REPLACE FUNCTION app_auth.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
AS $$
    SELECT app_auth.current_role() = 'admin';
$$;

-- 4. Defense-in-depth RLS (never replaces explicit parameterized WHERE clauses in repositories)
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tutors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tutor_sessions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS students_isolation_policy ON public.students;
CREATE POLICY students_isolation_policy ON public.students
    FOR SELECT
    USING (
        app_auth.is_admin()
        OR user_id = app_auth.current_user_id()
    );

DROP POLICY IF EXISTS tutors_isolation_policy ON public.tutors;
CREATE POLICY tutors_isolation_policy ON public.tutors
    FOR SELECT
    USING (
        app_auth.is_admin()
        OR user_id = app_auth.current_user_id()
    );

DROP POLICY IF EXISTS leads_isolation_policy ON public.leads;
CREATE POLICY leads_isolation_policy ON public.leads
    FOR SELECT
    USING (
        app_auth.is_admin()
        OR user_id = app_auth.current_user_id()
    );

DROP POLICY IF EXISTS sessions_isolation_policy ON public.tutor_sessions;
CREATE POLICY sessions_isolation_policy ON public.tutor_sessions
    FOR SELECT
    USING (
        app_auth.is_admin()
        OR tutor_id IN (SELECT id FROM public.tutors WHERE user_id = app_auth.current_user_id())
        OR student_id IN (SELECT id FROM public.students WHERE user_id = app_auth.current_user_id())
    );
