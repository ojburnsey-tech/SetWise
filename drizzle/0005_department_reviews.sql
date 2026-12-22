CREATE TABLE "paper_review" (
	"id" text PRIMARY KEY NOT NULL,
	"paper_id" text NOT NULL,
	"folder_id" text NOT NULL,
	"author_member_id" text,
	"revision" text NOT NULL,
	"round" integer DEFAULT 1 NOT NULL,
	"state" text DEFAULT 'submitted' NOT NULL,
	"decided_by" text,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "review_comment" (
	"id" text PRIMARY KEY NOT NULL,
	"review_id" text NOT NULL,
	"user_id" text,
	"round" integer NOT NULL,
	"team" boolean NOT NULL,
	"question" integer,
	"text" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "review_folder" (
	"id" text PRIMARY KEY NOT NULL,
	"organization_id" text NOT NULL,
	"name" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "paper_review" ADD CONSTRAINT "paper_review_paper_id_paper_id_fk" FOREIGN KEY ("paper_id") REFERENCES "public"."paper"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "paper_review" ADD CONSTRAINT "paper_review_folder_id_review_folder_id_fk" FOREIGN KEY ("folder_id") REFERENCES "public"."review_folder"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "paper_review" ADD CONSTRAINT "paper_review_author_member_id_member_id_fk" FOREIGN KEY ("author_member_id") REFERENCES "public"."member"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "paper_review" ADD CONSTRAINT "paper_review_decided_by_user_id_fk" FOREIGN KEY ("decided_by") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "review_comment" ADD CONSTRAINT "review_comment_review_id_paper_review_id_fk" FOREIGN KEY ("review_id") REFERENCES "public"."paper_review"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "review_comment" ADD CONSTRAINT "review_comment_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "review_folder" ADD CONSTRAINT "review_folder_organization_id_organization_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organization"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "paper_review_current" ON "paper_review" USING btree ("paper_id") WHERE "paper_review"."state" <> 'withdrawn';--> statement-breakpoint
CREATE INDEX "paper_review_folder" ON "paper_review" USING btree ("folder_id","updated_at");--> statement-breakpoint
CREATE INDEX "review_comment_thread" ON "review_comment" USING btree ("review_id","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "review_folder_name" ON "review_folder" USING btree ("organization_id",lower("name"));