CREATE TYPE "reconciliation_status" AS ENUM('ok', 'mismatch');--> statement-breakpoint
CREATE TABLE "reconciliations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"day" date NOT NULL UNIQUE,
	"ran_at" timestamp with time zone DEFAULT now() NOT NULL,
	"bank_balance_minor" bigint NOT NULL,
	"ledger_balance_minor" bigint NOT NULL,
	"in_flight_minor" bigint NOT NULL,
	"difference_minor" bigint NOT NULL,
	"status" "reconciliation_status" NOT NULL,
	"mismatches" jsonb NOT NULL
);
