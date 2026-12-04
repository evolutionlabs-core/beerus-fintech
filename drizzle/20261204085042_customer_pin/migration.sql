ALTER TABLE "customers" ADD COLUMN "pin_hash" text NOT NULL;--> statement-breakpoint
ALTER TABLE "customers" ADD COLUMN "pin_failures" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "customers" ADD COLUMN "pin_locked_until" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "customers" ADD CONSTRAINT "pin_failures_check" CHECK ("pin_failures" >= 0);