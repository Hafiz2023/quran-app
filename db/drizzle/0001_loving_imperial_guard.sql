CREATE TABLE "qutor_data_audit_logs" (
	"id" text PRIMARY KEY NOT NULL,
	"label" text,
	"owner_email" text,
	"status" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"data" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "qutor_data_audit_logs" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "qutor_data_book_activity" (
	"id" text PRIMARY KEY NOT NULL,
	"label" text,
	"owner_email" text,
	"status" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"data" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "qutor_data_book_activity" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "qutor_data_bookings" (
	"id" text PRIMARY KEY NOT NULL,
	"label" text,
	"owner_email" text,
	"status" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"data" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "qutor_data_bookings" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "qutor_data_books" (
	"id" text PRIMARY KEY NOT NULL,
	"label" text,
	"owner_email" text,
	"status" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"data" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "qutor_data_books" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "qutor_data_email_dlq" (
	"id" text PRIMARY KEY NOT NULL,
	"label" text,
	"owner_email" text,
	"status" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"data" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "qutor_data_email_dlq" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "qutor_data_error_logs" (
	"id" text PRIMARY KEY NOT NULL,
	"label" text,
	"owner_email" text,
	"status" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"data" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "qutor_data_error_logs" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "qutor_data_fee_vouchers" (
	"id" text PRIMARY KEY NOT NULL,
	"label" text,
	"owner_email" text,
	"status" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"data" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "qutor_data_fee_vouchers" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "qutor_data_idempotency" (
	"id" text PRIMARY KEY NOT NULL,
	"label" text,
	"owner_email" text,
	"status" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"data" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "qutor_data_idempotency" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "qutor_data_leads" (
	"id" text PRIMARY KEY NOT NULL,
	"label" text,
	"owner_email" text,
	"status" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"data" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "qutor_data_leads" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "qutor_data_messages" (
	"id" text PRIMARY KEY NOT NULL,
	"label" text,
	"owner_email" text,
	"status" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"data" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "qutor_data_messages" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "qutor_data_newsletter" (
	"id" text PRIMARY KEY NOT NULL,
	"label" text,
	"owner_email" text,
	"status" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"data" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "qutor_data_newsletter" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "qutor_data_notifications" (
	"id" text PRIMARY KEY NOT NULL,
	"label" text,
	"owner_email" text,
	"status" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"data" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "qutor_data_notifications" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "qutor_data_payments" (
	"id" text PRIMARY KEY NOT NULL,
	"label" text,
	"owner_email" text,
	"status" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"data" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "qutor_data_payments" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "qutor_data_replacement_history" (
	"id" text PRIMARY KEY NOT NULL,
	"label" text,
	"owner_email" text,
	"status" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"data" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "qutor_data_replacement_history" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "qutor_data_salary_deductions" (
	"id" text PRIMARY KEY NOT NULL,
	"label" text,
	"owner_email" text,
	"status" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"data" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "qutor_data_salary_deductions" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "qutor_data_salary_disputes" (
	"id" text PRIMARY KEY NOT NULL,
	"label" text,
	"owner_email" text,
	"status" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"data" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "qutor_data_salary_disputes" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "qutor_data_salary_payouts" (
	"id" text PRIMARY KEY NOT NULL,
	"label" text,
	"owner_email" text,
	"status" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"data" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "qutor_data_salary_payouts" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "qutor_data_students" (
	"id" text PRIMARY KEY NOT NULL,
	"label" text,
	"owner_email" text,
	"status" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"data" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "qutor_data_students" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "qutor_data_subscription_plans" (
	"id" text PRIMARY KEY NOT NULL,
	"label" text,
	"owner_email" text,
	"status" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"data" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "qutor_data_subscription_plans" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "qutor_data_subscriptions" (
	"id" text PRIMARY KEY NOT NULL,
	"label" text,
	"owner_email" text,
	"status" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"data" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "qutor_data_subscriptions" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "qutor_data_tutor_leaves" (
	"id" text PRIMARY KEY NOT NULL,
	"label" text,
	"owner_email" text,
	"status" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"data" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "qutor_data_tutor_leaves" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "qutor_data_tutors" (
	"id" text PRIMARY KEY NOT NULL,
	"label" text,
	"owner_email" text,
	"status" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"data" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "qutor_data_tutors" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "qutor_data_users" (
	"id" text PRIMARY KEY NOT NULL,
	"label" text,
	"owner_email" text,
	"status" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"data" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "qutor_data_users" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE INDEX "idx_qutor_data_audit_logs_sort" ON "qutor_data_audit_logs" USING btree ("sort_order","created_at");--> statement-breakpoint
CREATE INDEX "idx_qutor_data_audit_logs_owner_email" ON "qutor_data_audit_logs" USING btree ("owner_email") WHERE "qutor_data_audit_logs"."owner_email" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "idx_qutor_data_book_activity_sort" ON "qutor_data_book_activity" USING btree ("sort_order","created_at");--> statement-breakpoint
CREATE INDEX "idx_qutor_data_book_activity_owner_email" ON "qutor_data_book_activity" USING btree ("owner_email") WHERE "qutor_data_book_activity"."owner_email" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "idx_qutor_data_bookings_sort" ON "qutor_data_bookings" USING btree ("sort_order","created_at");--> statement-breakpoint
CREATE INDEX "idx_qutor_data_bookings_owner_email" ON "qutor_data_bookings" USING btree ("owner_email") WHERE "qutor_data_bookings"."owner_email" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "idx_qutor_data_books_sort" ON "qutor_data_books" USING btree ("sort_order","created_at");--> statement-breakpoint
CREATE INDEX "idx_qutor_data_books_owner_email" ON "qutor_data_books" USING btree ("owner_email") WHERE "qutor_data_books"."owner_email" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "idx_qutor_data_email_dlq_sort" ON "qutor_data_email_dlq" USING btree ("sort_order","created_at");--> statement-breakpoint
CREATE INDEX "idx_qutor_data_email_dlq_owner_email" ON "qutor_data_email_dlq" USING btree ("owner_email") WHERE "qutor_data_email_dlq"."owner_email" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "idx_qutor_data_error_logs_sort" ON "qutor_data_error_logs" USING btree ("sort_order","created_at");--> statement-breakpoint
CREATE INDEX "idx_qutor_data_error_logs_owner_email" ON "qutor_data_error_logs" USING btree ("owner_email") WHERE "qutor_data_error_logs"."owner_email" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "idx_qutor_data_fee_vouchers_sort" ON "qutor_data_fee_vouchers" USING btree ("sort_order","created_at");--> statement-breakpoint
CREATE INDEX "idx_qutor_data_fee_vouchers_owner_email" ON "qutor_data_fee_vouchers" USING btree ("owner_email") WHERE "qutor_data_fee_vouchers"."owner_email" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "idx_qutor_data_idempotency_sort" ON "qutor_data_idempotency" USING btree ("sort_order","created_at");--> statement-breakpoint
CREATE INDEX "idx_qutor_data_idempotency_owner_email" ON "qutor_data_idempotency" USING btree ("owner_email") WHERE "qutor_data_idempotency"."owner_email" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "idx_qutor_data_leads_sort" ON "qutor_data_leads" USING btree ("sort_order","created_at");--> statement-breakpoint
CREATE INDEX "idx_qutor_data_leads_owner_email" ON "qutor_data_leads" USING btree ("owner_email") WHERE "qutor_data_leads"."owner_email" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "idx_qutor_data_messages_sort" ON "qutor_data_messages" USING btree ("sort_order","created_at");--> statement-breakpoint
CREATE INDEX "idx_qutor_data_messages_owner_email" ON "qutor_data_messages" USING btree ("owner_email") WHERE "qutor_data_messages"."owner_email" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "idx_qutor_data_newsletter_sort" ON "qutor_data_newsletter" USING btree ("sort_order","created_at");--> statement-breakpoint
CREATE INDEX "idx_qutor_data_newsletter_owner_email" ON "qutor_data_newsletter" USING btree ("owner_email") WHERE "qutor_data_newsletter"."owner_email" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "idx_qutor_data_notifications_sort" ON "qutor_data_notifications" USING btree ("sort_order","created_at");--> statement-breakpoint
CREATE INDEX "idx_qutor_data_notifications_owner_email" ON "qutor_data_notifications" USING btree ("owner_email") WHERE "qutor_data_notifications"."owner_email" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "idx_qutor_data_payments_sort" ON "qutor_data_payments" USING btree ("sort_order","created_at");--> statement-breakpoint
CREATE INDEX "idx_qutor_data_payments_owner_email" ON "qutor_data_payments" USING btree ("owner_email") WHERE "qutor_data_payments"."owner_email" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "idx_qutor_data_replacement_history_sort" ON "qutor_data_replacement_history" USING btree ("sort_order","created_at");--> statement-breakpoint
CREATE INDEX "idx_qutor_data_replacement_history_owner_email" ON "qutor_data_replacement_history" USING btree ("owner_email") WHERE "qutor_data_replacement_history"."owner_email" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "idx_qutor_data_salary_deductions_sort" ON "qutor_data_salary_deductions" USING btree ("sort_order","created_at");--> statement-breakpoint
CREATE INDEX "idx_qutor_data_salary_deductions_owner_email" ON "qutor_data_salary_deductions" USING btree ("owner_email") WHERE "qutor_data_salary_deductions"."owner_email" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "idx_qutor_data_salary_disputes_sort" ON "qutor_data_salary_disputes" USING btree ("sort_order","created_at");--> statement-breakpoint
CREATE INDEX "idx_qutor_data_salary_disputes_owner_email" ON "qutor_data_salary_disputes" USING btree ("owner_email") WHERE "qutor_data_salary_disputes"."owner_email" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "idx_qutor_data_salary_payouts_sort" ON "qutor_data_salary_payouts" USING btree ("sort_order","created_at");--> statement-breakpoint
CREATE INDEX "idx_qutor_data_salary_payouts_owner_email" ON "qutor_data_salary_payouts" USING btree ("owner_email") WHERE "qutor_data_salary_payouts"."owner_email" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "idx_qutor_data_students_sort" ON "qutor_data_students" USING btree ("sort_order","created_at");--> statement-breakpoint
CREATE INDEX "idx_qutor_data_students_owner_email" ON "qutor_data_students" USING btree ("owner_email") WHERE "qutor_data_students"."owner_email" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "idx_qutor_data_subscription_plans_sort" ON "qutor_data_subscription_plans" USING btree ("sort_order","created_at");--> statement-breakpoint
CREATE INDEX "idx_qutor_data_subscription_plans_owner_email" ON "qutor_data_subscription_plans" USING btree ("owner_email") WHERE "qutor_data_subscription_plans"."owner_email" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "idx_qutor_data_subscriptions_sort" ON "qutor_data_subscriptions" USING btree ("sort_order","created_at");--> statement-breakpoint
CREATE INDEX "idx_qutor_data_subscriptions_owner_email" ON "qutor_data_subscriptions" USING btree ("owner_email") WHERE "qutor_data_subscriptions"."owner_email" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "idx_qutor_data_tutor_leaves_sort" ON "qutor_data_tutor_leaves" USING btree ("sort_order","created_at");--> statement-breakpoint
CREATE INDEX "idx_qutor_data_tutor_leaves_owner_email" ON "qutor_data_tutor_leaves" USING btree ("owner_email") WHERE "qutor_data_tutor_leaves"."owner_email" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "idx_qutor_data_tutors_sort" ON "qutor_data_tutors" USING btree ("sort_order","created_at");--> statement-breakpoint
CREATE INDEX "idx_qutor_data_tutors_owner_email" ON "qutor_data_tutors" USING btree ("owner_email") WHERE "qutor_data_tutors"."owner_email" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "idx_qutor_data_users_sort" ON "qutor_data_users" USING btree ("sort_order","created_at");--> statement-breakpoint
CREATE INDEX "idx_qutor_data_users_owner_email" ON "qutor_data_users" USING btree ("owner_email") WHERE "qutor_data_users"."owner_email" IS NOT NULL;