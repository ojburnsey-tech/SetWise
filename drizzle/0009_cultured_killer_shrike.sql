CREATE TABLE "classroom_post" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"paper_id" text NOT NULL,
	"course_id" text NOT NULL,
	"kind" text NOT NULL,
	"state" text NOT NULL,
	"title" text NOT NULL,
	"revision" text NOT NULL,
	"file_id" text,
	"item_id" text,
	"link" text,
	"scheme_file_id" text,
	"scheme_item_id" text,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "printed_copy" (
	"code" text PRIMARY KEY NOT NULL,
	"paper_id" text NOT NULL,
	"revision" text NOT NULL,
	"content" jsonb NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
DROP INDEX "paper_user_idx";--> statement-breakpoint
ALTER TABLE "paper" ADD COLUMN "family_id" text;--> statement-breakpoint
ALTER TABLE "paper" ADD COLUMN "source_content" jsonb;--> statement-breakpoint
ALTER TABLE "paper" ADD COLUMN "deleted_at" timestamp;--> statement-breakpoint
ALTER TABLE "classroom_post" ADD CONSTRAINT "classroom_post_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "classroom_post" ADD CONSTRAINT "classroom_post_paper_id_paper_id_fk" FOREIGN KEY ("paper_id") REFERENCES "public"."paper"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "printed_copy" ADD CONSTRAINT "printed_copy_paper_id_paper_id_fk" FOREIGN KEY ("paper_id") REFERENCES "public"."paper"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "classroom_post_place" ON "classroom_post" USING btree ("paper_id","course_id","kind");--> statement-breakpoint
CREATE UNIQUE INDEX "printed_copy_revision" ON "printed_copy" USING btree ("paper_id","revision");--> statement-breakpoint
CREATE INDEX "paper_family_idx" ON "paper" USING btree ("family_id");--> statement-breakpoint
CREATE INDEX "paper_deleted_idx" ON "paper" USING btree ("deleted_at") WHERE "paper"."deleted_at" is not null;--> statement-breakpoint
CREATE INDEX "paper_user_idx" ON "paper" USING btree ("user_id","created_at");--> statement-breakpoint
UPDATE "paper" SET "family_id" = "parent_id" WHERE "parent_id" IS NOT NULL;
