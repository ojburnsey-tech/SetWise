CREATE TABLE "agreement" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"document" text NOT NULL,
	"version" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "contract" (
	"id" text PRIMARY KEY NOT NULL,
	"reference_type" text NOT NULL,
	"reference_id" text NOT NULL,
	"buyer_id" text NOT NULL,
	"email" text NOT NULL,
	"plan" text NOT NULL,
	"terms_version" text NOT NULL,
	"agreed_at" timestamp NOT NULL,
	"started_at" timestamp NOT NULL,
	"price_pence" integer NOT NULL,
	"seats" integer DEFAULT 1 NOT NULL,
	"paused_until" timestamp,
	"reminded_for" timestamp,
	"withdrawn_at" timestamp,
	"refund" text DEFAULT 'none' NOT NULL,
	"refunded_pence" integer,
	"ends_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "legal_notice" (
	"key" text PRIMARY KEY NOT NULL,
	"contract_id" text NOT NULL,
	"recipient" text NOT NULL,
	"subject" text NOT NULL,
	"html" text NOT NULL,
	"text" text NOT NULL,
	"claimed_at" timestamp,
	"sent_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "agreement" ADD CONSTRAINT "agreement_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "legal_notice" ADD CONSTRAINT "legal_notice_contract_id_contract_id_fk" FOREIGN KEY ("contract_id") REFERENCES "public"."contract"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "agreement_user_document_idx" ON "agreement" USING btree ("user_id","document","version");--> statement-breakpoint
CREATE INDEX "contract_reference_idx" ON "contract" USING btree ("reference_type","reference_id");--> statement-breakpoint
CREATE INDEX "contract_buyer_idx" ON "contract" USING btree ("buyer_id");--> statement-breakpoint
CREATE INDEX "legal_notice_contract_idx" ON "legal_notice" USING btree ("contract_id");