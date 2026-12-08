# Qutor Online Quran Academy Management System — Setup, Migrations & Deployment Guide

## 1. Architecture Overview
The application provides three isolated role-based portals (**Student**, **Tutor**, **Admin**) built with Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, and a protected storage + relational SQL schema:

- **Student Portal (`/dashboard`)**: Profile management, verified tutor search, Smart Auto-Assign booking, double-booking guard, policy-aware cancel/reschedule, Weekly/Monthly/Yearly plans, JazzCash/EasyPaisa/Bank Transfer/Online Card checkout, printable receipts, PDF Book Store, and notifications.
- **Tutor Portal (`/dashboard`)**: Qualification & availability management, assigned students, class attendance & completion (`Completed`, `Student Absent`, `Tutor Absent`), daily/weekly/monthly teaching hours, automatic salary calculation (verified completed classes only), deductions & dispute submission, and leave/unavailability requests triggering Smart Replacement.
- **Admin Master Portal (`/admin`)**: Master KPIs, 10 interactive database charts with date filters, Excel (CSV) & PDF report exports, booking & replacement management (`/admin/bookings`), exam scheduling and CRUD (`/admin/exams`), plan & credit monitoring (`/admin/plans`), payment verification & refunds (`/admin/payments`), tutor payroll/deductions/disputes/discipline (`/admin/salaries`), PDF Book Store administration (`/admin/library`), audit/error logs & backup/recovery (`/admin/audit`), and gateway/policy settings (`/admin/settings`).

## 2. Environment Configuration (`.env.local`)
Copy `.env.example` to `.env.local` and configure:

```env
NEXT_PUBLIC_APP_URL=http://localhost:3000
AUTH_SECRET=<64-char-random-hex-secret>

# Supabase Auth and PostgreSQL persistence
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SECRET_KEY=
DATABASE_URL=

# Optional PostgreSQL connection string for SQL migrations
DATABASE_URL=

# Optional Brevo email onboarding/notifications
BREVO_API_KEY=
BREVO_SENDER_EMAIL=no-reply@qutor.com
BREVO_SENDER_NAME=Qutor Academy
```

## 3. Local Setup & Running
```bash
npm install
npm run dev
```
Open `http://localhost:3000`.

### Demo Accounts (`/login`)
- **Student**: `student@qutor.com` / `Student@1234`
- **Tutor**: `ahmed@qutor.com` / `Tutor@1234`
- **Admin**: `admin@qutor.com` / `Admin@1234`

## 4. Database Setup & Migrations (Supabase / PostgreSQL)
1. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (from Supabase Project Settings -> API Keys) to `.env.local` for Supabase Auth.
2. Configure `DATABASE_URL` with the Supabase PostgreSQL connection string (prefer the pooler URL) to enable Drizzle ORM persistence.
3. Apply the versioned Drizzle migrations with `npm run db:migrate`. This creates the `platform_settings` table and namespaced `qutor_data_*` collection tables without colliding with the older normalized schema.
4. Run `npm run db:seed` to import local JSON records into the matching `qutor_data_*` tables without deleting existing database rows. JSON files remain as seed/backup data.
5. Start the app and verify connectivity at `GET /api/health/supabase` or in `/admin/audit`. The Admin Audit page also has **Sync Local Data to PostgreSQL** for deliberate replacement syncs.

For manual Supabase SQL Editor setup instead, run `db/supabase_setup.sql` rather than `npm run db:migrate`; do not apply both initial schema paths to the same database.

Versioned relational SQL migrations also live in `db/migrations/`:
1. `0001_extensions_and_utc.sql` — Extensions & UTC timestamp trigger.
2. `0002_core_relational_schema.sql` — Users, Tutors, Students, Leads, Sessions, Idempotency, Email DLQ.
3. `0003_indexes_views_and_rls.sql` — Partial/cursor indexes, `security_invoker` views, and RLS isolation policies.
4. `0004_cron_pgmq_fdw.sql` — Scheduled background jobs & queues.
5. `0005_academy_full_system.sql` — Subscription plans, subscriptions, payments, bookings, smart replacements, leaves, salary deductions/payouts/disputes, PDF books, notifications, audit logs, and platform settings.

Apply migrations to PostgreSQL:
```bash
for f in db/migrations/*.sql; do psql "$DATABASE_URL" -f "$f"; done
```

## 5. Protected PDF Storage
Uploaded PDF books are stored outside `public/` in `storage/books/` and cover images in `storage/covers/`. Access is strictly enforced by `/api/books/[id]/file` (role, subscription plan, course assignment, and `allowDownload` checks) with `%PDF-` signature validation in `lib/services/uploadService.ts`.

## 6. Verification Commands
```bash
npx tsc --noEmit
npm run lint
node --experimental-strip-types --test tests/academy.test.ts
npm run build
```

## 7. Production Deployment Guidance
1. Set `AUTH_SECRET` to a strong 32+ byte random string and `FORCE_SECURE_COOKIE=true` behind HTTPS.
2. Mount persistent storage for `data/` and `storage/` (or point repositories to PostgreSQL via `DATABASE_URL`).
3. Run `npm run build` and `npm run start` behind a TLS reverse proxy (Nginx, Vercel, or Railway/Render with persistent disk).
4. Schedule daily backups using `/api/admin/backup` or automated PostgreSQL `pg_basebackup` snapshots.
