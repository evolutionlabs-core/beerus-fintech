CREATE TABLE "accounts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"account_kind" "account_kind" NOT NULL,
	"customer_id" uuid,
	"balance_minor" bigint NOT NULL,
	CONSTRAINT "balance_minor_check" CHECK ("balance_minor" >= 0)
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
	"entry_id" uuid,
	"account_id" uuid,
	"amount_minor" bigint NOT NULL,
	CONSTRAINT "amount_minor_check" CHECK ("amount_minor" != 0)
);
--> statement-breakpoint
CREATE TABLE "transfers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"customer_id" uuid,
	"direction" "direction" NOT NULL,
	"channel" "transfer_channel" NOT NULL,
	"status" "transfer_status" NOT NULL,
	"amount_minor" bigint NOT NULL,
	"fee_minor" bigint NOT NULL,
	"stamp_duty_minor" bigint NOT NULL,
	"counterparty_name" text NOT NULL,
	"counterparty_account_number" varchar(10) NOT NULL,
	"counterparty_bank_code" text NOT NULL,
	"counterparty_bank_name" text NOT NULL,
	"narration" text NOT NULL,
	"idempotency_key" text NOT NULL UNIQUE,
	"session_id" text NOT NULL UNIQUE,
	"failure_reason" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"completed_at" timestamp with time zone,
	CONSTRAINT "amount_minor_check" CHECK ("amount_minor" > 0),
	CONSTRAINT "account_number_check" CHECK ("counterparty_account_number" ~ '^[0-9]{10}$')
);
--> statement-breakpoint
ALTER TABLE "accounts" ADD CONSTRAINT "accounts_customer_id_customers_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id");--> statement-breakpoint
ALTER TABLE "entries" ADD CONSTRAINT "entries_transfer_id_transfers_id_fkey" FOREIGN KEY ("transfer_id") REFERENCES "transfers"("id");--> statement-breakpoint
ALTER TABLE "lines" ADD CONSTRAINT "lines_entry_id_entries_id_fkey" FOREIGN KEY ("entry_id") REFERENCES "entries"("id");--> statement-breakpoint
ALTER TABLE "lines" ADD CONSTRAINT "lines_account_id_accounts_id_fkey" FOREIGN KEY ("account_id") REFERENCES "accounts"("id");--> statement-breakpoint
ALTER TABLE "transfers" ADD CONSTRAINT "transfers_customer_id_customers_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id");