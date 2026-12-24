CREATE TABLE "connect_link" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"token_hash" text NOT NULL,
	"used_at" timestamp,
	"expires_at" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "connect_link_token_hash_unique" UNIQUE("token_hash")
);
--> statement-breakpoint
CREATE TABLE "network_profile" (
	"user_id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"listed" boolean DEFAULT false NOT NULL,
	"subjects" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"school" text,
	"role" text,
	"area" text,
	"emails" boolean DEFAULT true NOT NULL,
	"confirmed_at" timestamp NOT NULL,
	"paused_at" timestamp,
	"paused_by" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "network_report" (
	"id" text PRIMARY KEY NOT NULL,
	"reporter_id" text,
	"subject_id" text,
	"item_id" text,
	"reason" text NOT NULL,
	"details" text,
	"evidence" jsonb NOT NULL,
	"state" text DEFAULT 'open' NOT NULL,
	"removed_item" boolean DEFAULT false NOT NULL,
	"paused_teacher" boolean DEFAULT false NOT NULL,
	"note" text,
	"decided_by" text,
	"decided_at" timestamp,
	"appeal" text,
	"appealed_at" timestamp,
	"appeal_note" text,
	"appeal_decided_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "share_list" (
	"id" text PRIMARY KEY NOT NULL,
	"owner_id" text NOT NULL,
	"name" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "share_list_member" (
	"list_id" text NOT NULL,
	"user_id" text NOT NULL,
	CONSTRAINT "share_list_member_list_id_user_id_pk" PRIMARY KEY("list_id","user_id")
);
--> statement-breakpoint
CREATE TABLE "shared_item" (
	"id" text PRIMARY KEY NOT NULL,
	"sender_id" text NOT NULL,
	"organization_id" text,
	"title" text NOT NULL,
	"payload" jsonb NOT NULL,
	"answers" boolean NOT NULL,
	"removed_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "shared_recipient" (
	"item_id" text NOT NULL,
	"user_id" text NOT NULL,
	"saved_at" timestamp,
	"saved_id" text,
	"hidden_at" timestamp,
	CONSTRAINT "shared_recipient_item_id_user_id_pk" PRIMARY KEY("item_id","user_id")
);
--> statement-breakpoint
CREATE TABLE "teacher_block" (
	"blocker_id" text NOT NULL,
	"blocked_id" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "teacher_block_blocker_id_blocked_id_pk" PRIMARY KEY("blocker_id","blocked_id")
);
--> statement-breakpoint
CREATE TABLE "teacher_connection" (
	"id" text PRIMARY KEY NOT NULL,
	"pair_key" text NOT NULL,
	"requester_id" text NOT NULL,
	"recipient_id" text NOT NULL,
	"state" text NOT NULL,
	"requested_at" timestamp DEFAULT now() NOT NULL,
	"decided_at" timestamp,
	"decided_by" text,
	CONSTRAINT "teacher_connection_pair_key_unique" UNIQUE("pair_key")
);
--> statement-breakpoint
ALTER TABLE "bank_question" ADD COLUMN "origin_share_id" text;--> statement-breakpoint
ALTER TABLE "department_settings" ADD COLUMN "outside_sharing" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "paper" ADD COLUMN "origin_share_id" text;--> statement-breakpoint
ALTER TABLE "connect_link" ADD CONSTRAINT "connect_link_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "network_profile" ADD CONSTRAINT "network_profile_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "network_report" ADD CONSTRAINT "network_report_reporter_id_user_id_fk" FOREIGN KEY ("reporter_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "network_report" ADD CONSTRAINT "network_report_subject_id_user_id_fk" FOREIGN KEY ("subject_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "network_report" ADD CONSTRAINT "network_report_decided_by_user_id_fk" FOREIGN KEY ("decided_by") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "share_list" ADD CONSTRAINT "share_list_owner_id_user_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "share_list_member" ADD CONSTRAINT "share_list_member_list_id_share_list_id_fk" FOREIGN KEY ("list_id") REFERENCES "public"."share_list"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "share_list_member" ADD CONSTRAINT "share_list_member_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shared_item" ADD CONSTRAINT "shared_item_sender_id_user_id_fk" FOREIGN KEY ("sender_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shared_item" ADD CONSTRAINT "shared_item_organization_id_organization_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organization"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shared_recipient" ADD CONSTRAINT "shared_recipient_item_id_shared_item_id_fk" FOREIGN KEY ("item_id") REFERENCES "public"."shared_item"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shared_recipient" ADD CONSTRAINT "shared_recipient_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "teacher_block" ADD CONSTRAINT "teacher_block_blocker_id_user_id_fk" FOREIGN KEY ("blocker_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "teacher_block" ADD CONSTRAINT "teacher_block_blocked_id_user_id_fk" FOREIGN KEY ("blocked_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "teacher_connection" ADD CONSTRAINT "teacher_connection_requester_id_user_id_fk" FOREIGN KEY ("requester_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "teacher_connection" ADD CONSTRAINT "teacher_connection_recipient_id_user_id_fk" FOREIGN KEY ("recipient_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "connect_link_user" ON "connect_link" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "network_profile_listed" ON "network_profile" USING btree ("listed","name");--> statement-breakpoint
CREATE INDEX "network_report_state" ON "network_report" USING btree ("state","created_at");--> statement-breakpoint
CREATE INDEX "network_report_subject" ON "network_report" USING btree ("subject_id","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "share_list_name" ON "share_list" USING btree ("owner_id",lower("name"));--> statement-breakpoint
CREATE INDEX "share_list_member_user" ON "share_list_member" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "shared_item_sender" ON "shared_item" USING btree ("sender_id","created_at");--> statement-breakpoint
CREATE INDEX "shared_recipient_user" ON "shared_recipient" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "teacher_block_blocked" ON "teacher_block" USING btree ("blocked_id");--> statement-breakpoint
CREATE INDEX "teacher_connection_requester" ON "teacher_connection" USING btree ("requester_id","state");--> statement-breakpoint
CREATE INDEX "teacher_connection_recipient" ON "teacher_connection" USING btree ("recipient_id","state");--> statement-breakpoint
CREATE INDEX "paper_origin_share_idx" ON "paper" USING btree ("origin_share_id");