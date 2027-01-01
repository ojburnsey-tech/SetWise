CREATE TABLE "phone_push" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"endpoint" text NOT NULL,
	"p256dh" text NOT NULL,
	"auth" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "phone_push" ADD CONSTRAINT "phone_push_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "phone_push_endpoint" ON "phone_push" USING btree ("endpoint");--> statement-breakpoint
CREATE INDEX "phone_push_user_idx" ON "phone_push" USING btree ("user_id");