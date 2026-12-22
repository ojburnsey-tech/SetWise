CREATE TABLE "operation" (
	"key" text PRIMARY KEY NOT NULL,
	"user_id" text,
	"state" text NOT NULL,
	"external_id" text,
	"units" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"expires_at" timestamp
);
--> statement-breakpoint
ALTER TABLE "credit_event" ADD COLUMN "cost_micropence" integer;--> statement-breakpoint
ALTER TABLE "credit_event" ADD COLUMN "pending" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "paper" ADD COLUMN "worker_id" text;--> statement-breakpoint
ALTER TABLE "paper" ADD COLUMN "attempts" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "paper" ADD COLUMN "version_options" jsonb;--> statement-breakpoint
ALTER TABLE "operation" ADD CONSTRAINT "operation_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;