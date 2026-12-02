# Database, Reliability & Security Architecture

## 1. PostgreSQL Schema & Query Discipline
- **Versioned Migrations**: All schema changes live in `db/migrations/` (`0001` through `0004`).
- **Relational Integrity**: Core student, tutor, lead, fee, and session payout entities use normalized SQL tables with foreign keys, `CHECK` constraints for enums/statuses, and `BIGINT` minor units (`*_cents`) for exact monetary accounting.
- **No `SELECT *` or `COUNT(col)`**: Queries select explicit column lists and use `COUNT(*)` with `FILTER (WHERE ...)` for fee paid/unpaid breakdowns.
- **Timezones & Durations**: All timestamps are `TIMESTAMPTZ` normalized to UTC via `enforce_utc_timestamps()`, and class/payout durations use native PostgreSQL `INTERVAL`.
- **Cursor Pagination**: List endpoints paginate using composite keyset cursors (`created_at DESC, id DESC`) rather than `OFFSET`/`LIMIT`.
- **Archiving & Views**: Records use `archived_at TIMESTAMPTZ`, paired with partial indexes (`WHERE archived_at IS NULL`, `WHERE fee_status = 'Unpaid'`) and `WITH (security_invoker = true)` views (`active_students_v`, `active_tutors_v`, `admin_fee_summary_v`, `admin_tutor_salary_v`).
- **Isolated Authorization + Defense-in-Depth RLS**: Application services enforce explicit role/ownership checks (`lib/auth/authorize.ts`) and repository queries always pass explicit tenant `WHERE` filters; PostgreSQL RLS (`app_auth.current_user_id()`, `app_auth.current_role()`) acts as a secondary boundary.

## 2. Backup & Recovery Strategy
- **Continuous WAL Archiving (PITR)**: Enable Write-Ahead Log archiving to encrypted object storage for Point-in-Time Recovery down to 1-minute RPO.
- **Daily Encrypted Logical/Physical Snapshots**: Automated daily `pg_basebackup` / managed snapshots with 30-day retention and cross-region replication.
- **Monthly Restore Drills**: Automated verification restore into an isolated staging instance validating row counts (`COUNT(*)`), view integrity, and migration version parity.

## 3. Distributed Systems & Brevo Reliability
- **Timeouts**: All external HTTP calls (including Brevo `/v3/smtp/email`) enforce `AbortController` timeouts via `lib/http/fetchWithTimeout.ts`.
- **Idempotency**: Submissions (`POST /api/leads`, `POST /api/bookings`, tutor invites) honor `Idempotency-Key` headers / deterministic keys stored in `lib/resilience/idempotency.ts`.
- **Exponential Backoff + Jitter**: Transient failures (`429`, `5xx`, network/timeouts) retry with bounded exponential backoff and full jitter (`lib/resilience/retry.ts`).
- **Circuit Breaker**: Brevo calls pass through `lib/resilience/circuitBreaker.ts`, failing fast when the provider is degraded and probing recovery in `HALF_OPEN` state.
- **Dead Letter Queue (DLQ) & Eventual Consistency**: Permanently failed email jobs are persisted to the DLQ (`data/email_dlq.json` / `public.email_dlq`) so API responses never crash and admins can inspect and replay failed invites/notifications.
