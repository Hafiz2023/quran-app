# Database, Reliability & Security Architecture

## 1. PostgreSQL Schema & Query Discipline
- **Versioned Migrations**: Drizzle-managed application storage migrations live in `db/drizzle/`; the earlier normalized SQL schema remains in `db/migrations/`.
- **Application Persistence**: Service repositories use Drizzle with one `qutor_data_*` PostgreSQL table per JSON collection. Record payloads remain JSONB to preserve existing service contracts; indexed metadata supports ownership and status filtering. Local JSON files are retained as seed/backup data, not the primary store when `DATABASE_URL` is configured.
- **Exam Records**: Exam CRUD is restricted to admins and stored through the `exams` collection (`qutor_data_exams`), with `data/exams.json` retained as its seed/backup file.
- **Legacy Schema Isolation**: The `qutor_data_` prefix keeps these compatibility tables separate from the normalized `users`, `students`, `bookings`, and other tables defined by the earlier SQL migrations.
- **Relational Integrity**: Core student, tutor, lead, fee, and session payout entities use normalized SQL tables with foreign keys, `CHECK` constraints for enums/statuses, and `BIGINT` minor units (`*_cents`) for exact monetary accounting.
- **No `SELECT *` or `COUNT(col)`**: Queries select explicit column lists and use `COUNT(*)` with `FILTER (WHERE ...)` for fee paid/unpaid breakdowns.
- **Timezones & Durations**: All timestamps are `TIMESTAMPTZ` normalized to UTC via `enforce_utc_timestamps()`, and class/payout durations use native PostgreSQL `INTERVAL`.
- **Cursor Pagination (current limitation)**: List endpoints return bounded pages using composite keyset cursors (`created_at DESC, id DESC`), but the current JSON-compatible repository loads each full collection before filtering and paginating in application memory. This does not bound database reads or memory use; move filtering, ordering, and keyset pagination into SQL before collections become large.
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
