CREATE TABLE "bank_question" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"fingerprint" text NOT NULL,
	"snapshot" jsonb NOT NULL,
	"tags" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "bank_question" ADD CONSTRAINT "bank_question_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "bank_question_teacher_fingerprint" ON "bank_question" USING btree ("user_id","fingerprint");--> statement-breakpoint
CREATE INDEX "bank_question_teacher_time" ON "bank_question" USING btree ("user_id","created_at");