import { relations, sql } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { member, organization, user } from "./auth-schema";
import type { PaperContent, PaperRequest, ProgressState } from "@/lib/papers/types";

const id = () =>
  text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID());

const created = () => timestamp("created_at").notNull().defaultNow();

export const profile = pgTable("profile", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  title: text("title"),
  displayName: text("display_name"),
  role: text("role"),
  subjects: jsonb("subjects").$type<string[]>().notNull().default([]),
  onboarded: boolean("onboarded").notNull().default(false),
  defaultTemplateId: text("default_template_id"),
  emailWhenReady: boolean("email_when_ready").notNull().default(true),
  lastSeenWhatsNew: timestamp("last_seen_whats_new"),
  createdAt: created(),
});

export const schoolClass = pgTable(
  "school_class",
  {
    id: id(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    board: text("board").notNull(),
    subject: text("subject").notNull(),
    level: text("level").notNull(),
    yearGroup: text("year_group"),
    pupils: integer("pupils"),
    topicsCovered: jsonb("topics_covered").$type<string[]>().notNull().default([]),
    nextAssessment: text("next_assessment"),
    archivedAt: timestamp("archived_at"),
    createdAt: created(),
  },
  (t) => [index("school_class_user_idx").on(t.userId)],
);

export const template = pgTable(
  "template",
  {
    id: id(),
    userId: text("user_id").references(() => user.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    headingFont: text("heading_font").notNull().default("Helvetica"),
    bodyFont: text("body_font").notNull().default("Helvetica"),
    headingWeight: text("heading_weight").notNull().default("bold"),
    accent: text("accent").notNull().default("#111111"),
    createdAt: created(),
  },
  (t) => [index("template_user_idx").on(t.userId)],
);

export const paper = pgTable(
  "paper",
  {
    id: id(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    organizationId: text("organization_id").references(() => organization.id, {
      onDelete: "set null",
    }),
    classId: text("class_id").references(() => schoolClass.id, { onDelete: "set null" }),
    parentId: text("parent_id"),
    familyId: text("family_id"),
    sourceContent: jsonb("source_content").$type<PaperContent>(),
    variant: text("variant").notNull().default("A"),
    title: text("title").notNull(),
    kind: text("kind").notNull(),
    status: text("status").notNull().default("queued"),
    workerId: text("worker_id"),
    attempts: integer("attempts").notNull().default(0),
    versionOptions: jsonb("version_options").$type<{ newBusiness: boolean; newProducts: boolean; newFigures: boolean }>(),
    request: jsonb("request").$type<PaperRequest>().notNull(),
    content: jsonb("content").$type<PaperContent>(),
    progress: jsonb("progress").$type<ProgressState>(),
    error: text("error"),
    templateId: text("template_id"),
    sharedWithDepartment: boolean("shared_with_department").notNull().default(false),
    hideMarkSchemeUntil: timestamp("hide_mark_scheme_until"),
    demo: boolean("demo").notNull().default(false),
    originShareId: text("origin_share_id"),
    deletedAt: timestamp("deleted_at"),
    createdAt: created(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [index("paper_user_idx").on(t.userId, t.createdAt), index("paper_family_idx").on(t.familyId), index("paper_deleted_idx").on(t.deletedAt).where(sql`${t.deletedAt} is not null`), index("paper_org_idx").on(t.organizationId), index("paper_origin_share_idx").on(t.originShareId)],
);

export const paperVersion = pgTable(
  "paper_version",
  {
    id: id(),
    paperId: text("paper_id")
      .notNull()
      .references(() => paper.id, { onDelete: "cascade" }),
    label: text("label").notNull(),
    content: jsonb("content").$type<PaperContent>().notNull(),
    byUser: boolean("by_user").notNull().default(true),
    createdAt: created(),
  },
  (t) => [index("paper_version_paper_idx").on(t.paperId)],
);

export const printedCopy = pgTable(
  "printed_copy",
  {
    code: text("code").primaryKey(),
    paperId: text("paper_id")
      .notNull()
      .references(() => paper.id, { onDelete: "cascade" }),
    revision: text("revision").notNull(),
    content: jsonb("content").$type<PaperContent>().notNull(),
    createdAt: created(),
  },
  (t) => [uniqueIndex("printed_copy_revision").on(t.paperId, t.revision)],
);

export const classroomPost = pgTable(
  "classroom_post",
  {
    id: id(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    paperId: text("paper_id")
      .notNull()
      .references(() => paper.id, { onDelete: "cascade" }),
    courseId: text("course_id").notNull(),
    kind: text("kind").$type<"assignment" | "material">().notNull(),
    state: text("state").$type<"sending" | "unsure" | "draft" | "posted">().notNull(),
    title: text("title").notNull(),
    revision: text("revision").notNull(),
    fileId: text("file_id"),
    itemId: text("item_id"),
    link: text("link"),
    schemeFileId: text("scheme_file_id"),
    schemeItemId: text("scheme_item_id"),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
    createdAt: created(),
  },
  (t) => [uniqueIndex("classroom_post_place").on(t.paperId, t.courseId, t.kind)],
);

export const questionReport = pgTable("question_report", {
  id: id(),
  paperId: text("paper_id")
    .notNull()
    .references(() => paper.id, { onDelete: "cascade" }),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  questionNumber: integer("question_number").notNull(),
  reasons: jsonb("reasons").$type<string[]>().notNull().default([]),
  note: text("note"),
  resolved: boolean("resolved").notNull().default(false),
  createdAt: created(),
});

export const creditEvent = pgTable(
  "credit_event",
  {
    id: id(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    organizationId: text("organization_id"),
    paperId: text("paper_id"),
    amount: integer("amount").notNull(),
    reason: text("reason").notNull(),
    costPence: integer("cost_pence"),
    costMicropence: integer("cost_micropence"),
    pending: boolean("pending").notNull().default(false),
    createdAt: created(),
  },
  (t) => [
    index("credit_event_user_time_idx").on(t.userId, t.createdAt),
    index("credit_event_org_time_idx").on(t.organizationId, t.createdAt),
  ],
);

export const operation = pgTable("operation", {
  key: text("key").primaryKey(),
  userId: text("user_id").references(() => user.id, { onDelete: "cascade" }),
  state: text("state").notNull(),
  externalId: text("external_id"),
  units: integer("units").notNull().default(0),
  createdAt: created(),
  expiresAt: timestamp("expires_at"),
});

export const subscription = pgTable(
  "subscription",
  {
    id: id(),
    referenceId: text("reference_id").notNull(),
    referenceType: text("reference_type").notNull(),
    plan: text("plan").notNull(),
    status: text("status").notNull(),
    stripeCustomerId: text("stripe_customer_id"),
    stripeSubscriptionId: text("stripe_subscription_id"),
    seats: integer("seats"),
    periodEnd: timestamp("period_end"),
    cancelAtPeriodEnd: boolean("cancel_at_period_end").notNull().default(false),
    pausedFrom: timestamp("paused_from"),
    pausedUntil: timestamp("paused_until"),
    createdAt: created(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("subscription_reference_idx").on(t.referenceType, t.referenceId)],
);

export const agreement = pgTable(
  "agreement",
  {
    id: id(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    document: text("document").notNull(),
    version: text("version").notNull(),
    createdAt: created(),
  },
  (t) => [uniqueIndex("agreement_user_document_idx").on(t.userId, t.document, t.version)],
);

export const contract = pgTable(
  "contract",
  {
    id: text("id").primaryKey(),
    referenceType: text("reference_type").notNull(),
    referenceId: text("reference_id").notNull(),
    buyerId: text("buyer_id").notNull(),
    email: text("email").notNull(),
    plan: text("plan").notNull(),
    termsVersion: text("terms_version").notNull(),
    agreedAt: timestamp("agreed_at").notNull(),
    startedAt: timestamp("started_at").notNull(),
    pricePence: integer("price_pence").notNull(),
    seats: integer("seats").notNull().default(1),
    pausedUntil: timestamp("paused_until"),
    remindedFor: timestamp("reminded_for"),
    withdrawnAt: timestamp("withdrawn_at"),
    refund: text("refund").notNull().default("none"),
    refundedPence: integer("refunded_pence"),
    endsAt: timestamp("ends_at"),
    createdAt: created(),
  },
  (t) => [index("contract_reference_idx").on(t.referenceType, t.referenceId), index("contract_buyer_idx").on(t.buyerId)],
);

export const legalNotice = pgTable(
  "legal_notice",
  {
    key: text("key").primaryKey(),
    contractId: text("contract_id")
      .notNull()
      .references(() => contract.id, { onDelete: "cascade" }),
    recipient: text("recipient").notNull(),
    subject: text("subject").notNull(),
    html: text("html").notNull(),
    text: text("text").notNull(),
    claimedAt: timestamp("claimed_at"),
    sentAt: timestamp("sent_at"),
    createdAt: created(),
  },
  (t) => [index("legal_notice_contract_idx").on(t.contractId)],
);

export const departmentSettings = pgTable("department_settings", {
  organizationId: text("organization_id")
    .primaryKey()
    .references(() => organization.id, { onDelete: "cascade" }),
  schoolName: text("school_name"),
  termEndsOn: text("term_ends_on"),
  memberLimits: jsonb("member_limits").$type<Record<string, number>>().notNull().default({}),
  crest: text("crest"),
  crestOnPapers: boolean("crest_on_papers").notNull().default(true),
  headingColour: text("heading_colour"),
  outsideSharing: boolean("outside_sharing").notNull().default(true),
});

export const creditRequest = pgTable("credit_request", {
  id: id(),
  organizationId: text("organization_id")
    .notNull()
    .references(() => organization.id, { onDelete: "cascade" }),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  amount: integer("amount").notNull(),
  reason: text("reason"),
  status: text("status").notNull().default("open"),
  createdAt: created(),
});

export const branding = pgTable("branding", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  schoolName: text("school_name"),
  crest: text("crest"),
  crestOnPapers: boolean("crest_on_papers").notNull().default(true),
  headingColour: text("heading_colour"),
});

export const paperRelations = relations(paper, ({ one, many }) => ({
  schoolClass: one(schoolClass, { fields: [paper.classId], references: [schoolClass.id] }),
  versions: many(paperVersion),
}));

export const paperVersionRelations = relations(paperVersion, ({ one }) => ({
  paper: one(paper, { fields: [paperVersion.paperId], references: [paper.id] }),
}));

export const schoolClassRelations = relations(schoolClass, ({ many }) => ({
  papers: many(paper),
}));

export const bankQuestion = pgTable("bank_question", {
  id: id(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  fingerprint: text("fingerprint").notNull(),
  snapshot: jsonb("snapshot").$type<import("@/lib/studio/types").Snapshot>().notNull(),
  tags: jsonb("tags").$type<string[]>().notNull().default([]),
  originShareId: text("origin_share_id"),
  createdAt: created(),
}, (t) => [
  uniqueIndex("bank_question_teacher_fingerprint").on(t.userId, t.fingerprint),
  index("bank_question_teacher_time").on(t.userId, t.createdAt),
]);

export const reviewFolder = pgTable("review_folder", {
  id: id(),
  organizationId: text("organization_id").notNull().references(() => organization.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  createdAt: created(),
}, t => [uniqueIndex("review_folder_name").on(t.organizationId, sql`lower(${t.name})`)]);

export const paperReview = pgTable("paper_review", {
  id: id(),
  paperId: text("paper_id").notNull().references(() => paper.id, { onDelete: "cascade" }),
  folderId: text("folder_id").notNull().references(() => reviewFolder.id, { onDelete: "cascade" }),
  authorMemberId: text("author_member_id").references(() => member.id, { onDelete: "set null" }),
  revision: text("revision").notNull(),
  round: integer("round").notNull().default(1),
  state: text("state").$type<"submitted" | "changes" | "approved" | "withdrawn">().notNull().default("submitted"),
  decidedBy: text("decided_by").references(() => user.id, { onDelete: "set null" }),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
  createdAt: created(),
}, t => [
  uniqueIndex("paper_review_current").on(t.paperId).where(sql`${t.state} <> 'withdrawn'`),
  index("paper_review_folder").on(t.folderId, t.updatedAt),
]);

export const reviewComment = pgTable("review_comment", {
  id: id(),
  reviewId: text("review_id").notNull().references(() => paperReview.id, { onDelete: "cascade" }),
  userId: text("user_id").references(() => user.id, { onDelete: "cascade" }),
  round: integer("round").notNull(),
  team: boolean("team").notNull(),
  question: integer("question"),
  text: text("text").notNull(),
  createdAt: created(),
}, t => [index("review_comment_thread").on(t.reviewId, t.createdAt)]);

export const networkProfile = pgTable("network_profile", {
  userId: text("user_id").primaryKey().references(() => user.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  listed: boolean("listed").notNull().default(false),
  subjects: jsonb("subjects").$type<string[]>().notNull().default([]),
  school: text("school"),
  role: text("role"),
  area: text("area"),
  emails: boolean("emails").notNull().default(true),
  confirmedAt: timestamp("confirmed_at").notNull(),
  pausedAt: timestamp("paused_at"),
  pausedBy: text("paused_by").$type<"reports" | "admin">(),
  createdAt: created(),
}, t => [index("network_profile_listed").on(t.listed, t.name)]);

export const teacherConnection = pgTable("teacher_connection", {
  id: id(),
  pairKey: text("pair_key").notNull().unique(),
  requesterId: text("requester_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  recipientId: text("recipient_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  state: text("state").$type<"pending" | "accepted" | "declined" | "cancelled" | "ended">().notNull(),
  requestedAt: timestamp("requested_at").notNull().defaultNow(),
  decidedAt: timestamp("decided_at"),
  decidedBy: text("decided_by"),
}, t => [
  index("teacher_connection_requester").on(t.requesterId, t.state),
  index("teacher_connection_recipient").on(t.recipientId, t.state),
]);

export const connectLink = pgTable("connect_link", {
  id: id(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull().unique(),
  usedAt: timestamp("used_at"),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: created(),
}, t => [index("connect_link_user").on(t.userId)]);

export const teacherBlock = pgTable("teacher_block", {
  blockerId: text("blocker_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  blockedId: text("blocked_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  createdAt: created(),
}, t => [primaryKey({ columns: [t.blockerId, t.blockedId] }), index("teacher_block_blocked").on(t.blockedId)]);

export const shareList = pgTable("share_list", {
  id: id(),
  ownerId: text("owner_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  createdAt: created(),
}, t => [uniqueIndex("share_list_name").on(t.ownerId, sql`lower(${t.name})`)]);

export const shareListMember = pgTable("share_list_member", {
  listId: text("list_id").notNull().references(() => shareList.id, { onDelete: "cascade" }),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
}, t => [primaryKey({ columns: [t.listId, t.userId] }), index("share_list_member_user").on(t.userId)]);

export const sharedItem = pgTable("shared_item", {
  id: id(),
  senderId: text("sender_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  organizationId: text("organization_id").references(() => organization.id, { onDelete: "set null" }),
  title: text("title").notNull(),
  payload: jsonb("payload").$type<import("@/lib/network/types").SharedPayload>().notNull(),
  answers: boolean("answers").notNull(),
  removedAt: timestamp("removed_at"),
  createdAt: created(),
}, t => [index("shared_item_sender").on(t.senderId, t.createdAt)]);

export const sharedRecipient = pgTable("shared_recipient", {
  itemId: text("item_id").notNull().references(() => sharedItem.id, { onDelete: "cascade" }),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  savedAt: timestamp("saved_at"),
  savedId: text("saved_id"),
  hiddenAt: timestamp("hidden_at"),
}, t => [primaryKey({ columns: [t.itemId, t.userId] }), index("shared_recipient_user").on(t.userId)]);

export const networkReport = pgTable("network_report", {
  id: id(),
  reporterId: text("reporter_id").references(() => user.id, { onDelete: "set null" }),
  subjectId: text("subject_id").references(() => user.id, { onDelete: "set null" }),
  itemId: text("item_id"),
  reason: text("reason").notNull(),
  details: text("details"),
  evidence: jsonb("evidence").$type<import("@/lib/network/types").Evidence>().notNull(),
  state: text("state").$type<"open" | "dismissed" | "upheld" | "overturned">().notNull().default("open"),
  removedItem: boolean("removed_item").notNull().default(false),
  pausedTeacher: boolean("paused_teacher").notNull().default(false),
  note: text("note"),
  decidedBy: text("decided_by").references(() => user.id, { onDelete: "set null" }),
  decidedAt: timestamp("decided_at"),
  appeal: text("appeal"),
  appealedAt: timestamp("appealed_at"),
  appealNote: text("appeal_note"),
  appealDecidedAt: timestamp("appeal_decided_at"),
  createdAt: created(),
}, t => [index("network_report_state").on(t.state, t.createdAt), index("network_report_subject").on(t.subjectId, t.createdAt)]);

export const phonePush = pgTable(
  "phone_push",
  {
    id: id(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    endpoint: text("endpoint").notNull(),
    p256dh: text("p256dh").notNull(),
    auth: text("auth").notNull(),
    createdAt: created(),
  },
  (t) => [uniqueIndex("phone_push_endpoint").on(t.endpoint), index("phone_push_user_idx").on(t.userId)],
);
