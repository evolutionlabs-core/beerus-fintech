CREATE TYPE "account_kind" AS ENUM('customer', 'pool', 'in_flight', 'fees', 'stamp_duty', 'bank_charges');--> statement-breakpoint
CREATE TYPE "transfer_channel" AS ENUM('nip', 'internal');--> statement-breakpoint
CREATE TYPE "direction" AS ENUM('in', 'out');--> statement-breakpoint
CREATE TYPE "transfer_status" AS ENUM('pending', 'succeeded', 'failed');--> statement-breakpoint
CREATE TABLE "accounts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"account_kind" "account_kind" NOT NULL,
	"customer_id" uuid UNIQUE,
	"balance_minor" bigint NOT NULL,
	CONSTRAINT "balance_minor_check" CHECK ("account_kind" <> 'customer' OR "balance_minor" >= 0),
	CONSTRAINT "customer_id_check" CHECK (("account_kind" = 'customer') = ("customer_id" IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "customers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"name" text NOT NULL,
	"account_number" varchar(10) NOT NULL UNIQUE,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "account_number_check" CHECK ("account_number" ~ '^[0-9]{10}$')
);
--> statement-breakpoint
CREATE TABLE "entries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"transfer_id" uuid,
	"idempotency_key" text NOT NULL UNIQUE,
	"posted_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "lines" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"entry_id" uuid NOT NULL,
	"account_id" uuid NOT NULL,
	"amount_minor" bigint NOT NULL,
	CONSTRAINT "amount_minor_check" CHECK ("amount_minor" != 0)
);
--> statement-breakpoint
CREATE TABLE "transfers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"customer_id" uuid NOT NULL,
	"direction" "direction" NOT NULL,
	"channel" "transfer_channel" NOT NULL,
	"status" "transfer_status" NOT NULL,
	"amount_minor" bigint NOT NULL,
	"fee_minor" bigint DEFAULT 0 NOT NULL,
	"stamp_duty_minor" bigint DEFAULT 0 NOT NULL,
	"counterparty_name" text NOT NULL,
	"counterparty_account_number" varchar(10) NOT NULL,
	"counterparty_bank_code" text NOT NULL,
	"counterparty_bank_name" text NOT NULL,
	"narration" text NOT NULL,
	"idempotency_key" text NOT NULL UNIQUE,
	"session_id" text UNIQUE,
	"failure_reason" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"completed_at" timestamp with time zone,
	CONSTRAINT "amount_minor_check" CHECK ("amount_minor" > 0),
	CONSTRAINT "fee_minor_check" CHECK ("fee_minor" >= 0),
	CONSTRAINT "stamp_duty_minor_check" CHECK ("stamp_duty_minor" >= 0),
	CONSTRAINT "account_number_check" CHECK ("counterparty_account_number" ~ '^[0-9]{10}$')
);
--> statement-breakpoint
CREATE UNIQUE INDEX "system_account_kind_idx" ON "accounts" ("account_kind") WHERE "account_kind" <> 'customer';--> statement-breakpoint
CREATE INDEX "entries_transfer_id_idx" ON "entries" ("transfer_id");--> statement-breakpoint
CREATE INDEX "lines_entry_id_idx" ON "lines" ("entry_id");--> statement-breakpoint
CREATE INDEX "lines_account_id_idx" ON "lines" ("account_id");--> statement-breakpoint
CREATE INDEX "transfers_customer_id_created_at_idx" ON "transfers" ("customer_id","created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "transfers_status_idx" ON "transfers" ("status");--> statement-breakpoint
ALTER TABLE "accounts" ADD CONSTRAINT "accounts_customer_id_customers_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id");--> statement-breakpoint
ALTER TABLE "entries" ADD CONSTRAINT "entries_transfer_id_transfers_id_fkey" FOREIGN KEY ("transfer_id") REFERENCES "transfers"("id");--> statement-breakpoint
ALTER TABLE "lines" ADD CONSTRAINT "lines_entry_id_entries_id_fkey" FOREIGN KEY ("entry_id") REFERENCES "entries"("id");--> statement-breakpoint
ALTER TABLE "lines" ADD CONSTRAINT "lines_account_id_accounts_id_fkey" FOREIGN KEY ("account_id") REFERENCES "accounts"("id");--> statement-breakpoint
ALTER TABLE "transfers" ADD CONSTRAINT "transfers_customer_id_customers_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id");