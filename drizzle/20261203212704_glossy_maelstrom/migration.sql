ALTER TABLE "transfers" ADD COLUMN "bank_debit_minor" bigint;--> statement-breakpoint
ALTER TABLE "transfers" ADD CONSTRAINT "bank_debit_minor_check" CHECK ("bank_debit_minor" > 0);