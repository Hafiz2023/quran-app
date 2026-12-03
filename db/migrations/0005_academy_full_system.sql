-- 0005_academy_full_system.sql
-- Full Online Quran Academy Management System tables:
-- Subscription Plans, Subscriptions, Payments, Bookings/Classes,
-- Smart Tutor Replacements, Leaves, Salary & Deductions, Disputes,
-- PDF Book Store & Activity, Notifications, Audit Logs, and Settings.

CREATE TABLE IF NOT EXISTS public.subscription_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    cadence TEXT NOT NULL CHECK (cadence IN ('Weekly', 'Monthly', 'Yearly')),
    price_cents BIGINT NOT NULL CHECK (price_cents >= 0),
    credits_included INT NOT NULL CHECK (credits_included > 0),
    classes_per_week INT NOT NULL DEFAULT 2 CHECK (classes_per_week >= 1),
    session_duration_minutes INT NOT NULL DEFAULT 45 CHECK (session_duration_minutes >= 15),
    description TEXT NOT NULL DEFAULT '',
    features JSONB NOT NULL DEFAULT '[]'::jsonb,
    is_popular BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('UTC', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('UTC', now())
);

CREATE TABLE IF NOT EXISTS public.subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_email TEXT NOT NULL,
    student_name TEXT NOT NULL,
    plan_id UUID NOT NULL REFERENCES public.subscription_plans(id) ON DELETE RESTRICT,
    plan_name TEXT NOT NULL,
    cadence TEXT NOT NULL CHECK (cadence IN ('Weekly', 'Monthly', 'Yearly')),
    course TEXT NOT NULL,
    total_credits INT NOT NULL CHECK (total_credits >= 0),
    remaining_credits INT NOT NULL CHECK (remaining_credits >= 0),
    status TEXT NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Pending Payment', 'Expired', 'Cancelled')),
    starts_at TIMESTAMPTZ NOT NULL DEFAULT timezone('UTC', now()),
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('UTC', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('UTC', now())
);

CREATE TABLE IF NOT EXISTS public.payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    receipt_number TEXT NOT NULL UNIQUE,
    student_email TEXT NOT NULL,
    student_name TEXT NOT NULL,
    subscription_id UUID NULL REFERENCES public.subscriptions(id) ON DELETE SET NULL,
    plan_id UUID NULL REFERENCES public.subscription_plans(id) ON DELETE SET NULL,
    plan_name TEXT NOT NULL,
    gateway TEXT NOT NULL CHECK (gateway IN ('JazzCash', 'EasyPaisa', 'Bank Transfer', 'Online Card')),
    amount_cents BIGINT NOT NULL CHECK (amount_cents >= 0),
    currency TEXT NOT NULL DEFAULT 'USD',
    transaction_ref TEXT NOT NULL,
    sender_account TEXT NULL,
    notes TEXT NULL,
    status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Confirmed', 'Rejected', 'Refunded')),
    verified_by TEXT NULL,
    verified_at TIMESTAMPTZ NULL,
    refunded_at TIMESTAMPTZ NULL,
    refund_reason TEXT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('UTC', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('UTC', now())
);

CREATE TABLE IF NOT EXISTS public.bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_ref TEXT NOT NULL UNIQUE,
    student_name TEXT NOT NULL,
    student_email TEXT NOT NULL,
    phone TEXT NOT NULL DEFAULT '',
    course TEXT NOT NULL,
    plan TEXT NOT NULL DEFAULT 'Free Trial',
    class_date TEXT NOT NULL,
    class_time TEXT NOT NULL,
    duration_minutes INT NOT NULL DEFAULT 60 CHECK (duration_minutes >= 15 AND duration_minutes <= 240),
    tutor_id TEXT NULL,
    tutor_name TEXT NULL,
    original_tutor_id TEXT NULL,
    original_tutor_name TEXT NULL,
    student_level TEXT NOT NULL DEFAULT 'Beginner',
    status TEXT NOT NULL DEFAULT 'Confirmed' CHECK (status IN (
        'Confirmed', 'Completed', 'Student Absent', 'Tutor Absent',
        'Cancelled', 'Rescheduled', 'Needs Reschedule', 'Replaced'
    )),
    attendance_marked_at TIMESTAMPTZ NULL,
    attendance_marked_by TEXT NULL,
    lesson_notes TEXT NULL,
    credit_consumed BOOLEAN NOT NULL DEFAULT FALSE,
    credit_preserved BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('UTC', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('UTC', now())
);

CREATE TABLE IF NOT EXISTS public.tutor_replacements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_ref TEXT NOT NULL,
    student_email TEXT NOT NULL,
    student_name TEXT NOT NULL,
    course TEXT NOT NULL,
    student_level TEXT NOT NULL,
    class_date TEXT NOT NULL,
    class_time TEXT NOT NULL,
    original_tutor_id TEXT NOT NULL,
    original_tutor_name TEXT NOT NULL,
    replacement_tutor_id TEXT NULL,
    replacement_tutor_name TEXT NULL,
    reason TEXT NOT NULL,
    outcome TEXT NOT NULL CHECK (outcome IN ('Replaced', 'Reschedule Required')),
    credits_preserved BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('UTC', now())
);

CREATE TABLE IF NOT EXISTS public.tutor_leaves (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tutor_id TEXT NOT NULL,
    tutor_name TEXT NOT NULL,
    tutor_email TEXT NOT NULL,
    leave_date TEXT NOT NULL,
    time_slot TEXT NULL,
    reason TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Approved' CHECK (status IN ('Pending', 'Approved', 'Rejected')),
    replacements_triggered INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('UTC', now())
);

CREATE TABLE IF NOT EXISTS public.salary_deductions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tutor_id TEXT NOT NULL,
    tutor_name TEXT NOT NULL,
    tutor_email TEXT NOT NULL,
    amount_cents BIGINT NOT NULL CHECK (amount_cents >= 0),
    reason TEXT NOT NULL,
    booking_ref TEXT NULL,
    period_label TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Applied' CHECK (status IN ('Applied', 'Waived', 'Disputed')),
    created_by TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('UTC', now())
);

CREATE TABLE IF NOT EXISTS public.salary_payouts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    payout_ref TEXT NOT NULL UNIQUE,
    tutor_id TEXT NOT NULL,
    tutor_name TEXT NOT NULL,
    tutor_email TEXT NOT NULL,
    period_type TEXT NOT NULL CHECK (period_type IN ('Weekly', 'Monthly')),
    period_label TEXT NOT NULL,
    completed_classes INT NOT NULL DEFAULT 0,
    teaching_hours NUMERIC(8, 2) NOT NULL DEFAULT 0,
    gross_amount_cents BIGINT NOT NULL DEFAULT 0,
    deductions_cents BIGINT NOT NULL DEFAULT 0,
    net_amount_cents BIGINT NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Paid')),
    paid_at TIMESTAMPTZ NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('UTC', now())
);

CREATE TABLE IF NOT EXISTS public.salary_disputes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tutor_id TEXT NOT NULL,
    tutor_name TEXT NOT NULL,
    tutor_email TEXT NOT NULL,
    dispute_type TEXT NOT NULL CHECK (dispute_type IN ('Attendance', 'Salary Deduction', 'Hours Calculation')),
    reference_id TEXT NULL,
    reason TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Approved', 'Rejected')),
    admin_notes TEXT NULL,
    resolved_by TEXT NULL,
    resolved_at TIMESTAMPTZ NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('UTC', now())
);

CREATE TABLE IF NOT EXISTS public.books (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    serial_number TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    author TEXT NOT NULL,
    category TEXT NOT NULL,
    language TEXT NOT NULL DEFAULT 'Arabic & English',
    description TEXT NOT NULL DEFAULT '',
    cover_url TEXT NULL,
    file_name TEXT NOT NULL,
    file_path TEXT NOT NULL,
    file_size_bytes BIGINT NOT NULL DEFAULT 0,
    access_type TEXT NOT NULL DEFAULT 'Free' CHECK (access_type IN ('Free', 'Paid')),
    allow_download BOOLEAN NOT NULL DEFAULT TRUE,
    assigned_courses JSONB NOT NULL DEFAULT '[]'::jsonb,
    assigned_plans JSONB NOT NULL DEFAULT '[]'::jsonb,
    status TEXT NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive')),
    views_count INT NOT NULL DEFAULT 0,
    downloads_count INT NOT NULL DEFAULT 0,
    uploaded_by TEXT NOT NULL DEFAULT 'admin@qutor.com',
    uploaded_at TIMESTAMPTZ NOT NULL DEFAULT timezone('UTC', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('UTC', now())
);

CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recipient_email TEXT NOT NULL,
    recipient_role TEXT NOT NULL CHECK (recipient_role IN ('student', 'tutor', 'admin')),
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'system',
    action_url TEXT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('UTC', now())
);

CREATE TABLE IF NOT EXISTS public.audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_email TEXT NOT NULL,
    actor_role TEXT NOT NULL,
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id TEXT NULL,
    details JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('UTC', now())
);

CREATE TABLE IF NOT EXISTS public.platform_settings (
    key TEXT PRIMARY KEY,
    value JSONB NOT NULL,
    updated_by TEXT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('UTC', now())
);
