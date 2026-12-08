CREATE TABLE "qutor_data_exams" (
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
ALTER TABLE "qutor_data_exams" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE INDEX "idx_qutor_data_exams_sort" ON "qutor_data_exams" USING btree ("sort_order","created_at");--> statement-breakpoint
CREATE INDEX "idx_qutor_data_exams_owner_email" ON "qutor_data_exams" USING btree ("owner_email") WHERE "qutor_data_exams"."owner_email" IS NOT NULL;