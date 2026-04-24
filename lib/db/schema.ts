import {
  boolean,
  date,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

export const userRoleEnum = pgEnum("user_role", ["viewer", "researcher", "moderator", "admin"]);
export const userStatusEnum = pgEnum("user_status", ["active", "invited", "suspended"]);
export const cvSectionTypeEnum = pgEnum("cv_section_type", [
  "education",
  "appointment",
  "publication",
  "award",
  "grant",
  "talk",
  "media",
  "service",
]);
export const paperSourceTypeEnum = pgEnum("paper_source_type", ["uploaded", "external_import"]);
export const paperStatusEnum = pgEnum("paper_status", ["draft", "processing", "published", "failed", "archived"]);
export const visibilityEnum = pgEnum("visibility", ["public", "unlisted", "private"]);
export const paperAssetTypeEnum = pgEnum("paper_asset_type", ["pdf", "thumbnail", "preview_image", "generated_artifact"]);
export const uploadJobStatusEnum = pgEnum("upload_job_status", ["queued", "processing", "complete", "failed"]);
export const uploadJobStepEnum = pgEnum("upload_job_step", [
  "upload",
  "extract_text",
  "extract_metadata",
  "generate_summary",
  "generate_preview",
]);
export const commentStatusEnum = pgEnum("comment_status", ["visible", "hidden", "removed"]);
export const commentReactionTypeEnum = pgEnum("comment_reaction_type", ["like", "dislike"]);
export const followTargetTypeEnum = pgEnum("follow_target_type", ["user", "author", "lab"]);
export const analyticsEntityTypeEnum = pgEnum("analytics_entity_type", ["paper", "author", "lab", "playlist", "comment"]);
export const analyticsEventTypeEnum = pgEnum("analytics_event_type", [
  "view",
  "open_pdf",
  "comment_create",
  "favorite_add",
  "playlist_add",
  "follow",
]);
export const analyticsMetricEntityTypeEnum = pgEnum("analytics_metric_entity_type", ["author", "paper", "lab", "global"]);
export const moderationContentTypeEnum = pgEnum("moderation_content_type", ["paper", "comment", "account", "lab", "playlist"]);
export const moderationReasonCategoryEnum = pgEnum("moderation_reason_category", [
  "misinformation_risk",
  "copyright",
  "harassment",
  "spam",
  "fraud",
]);
export const moderationSeverityEnum = pgEnum("moderation_severity", ["low", "medium", "high"]);
export const moderationSourceEnum = pgEnum("moderation_source", [
  "community_report",
  "automated_detection",
  "expert_concern",
  "behavioral_signals",
  "user_report",
]);
export const moderationStatusEnum = pgEnum("moderation_status", [
  "triage",
  "under_review",
  "escalated",
  "action_needed",
  "resolved",
]);
export const moderationActionTypeEnum = pgEnum("moderation_action_type", [
  "approve",
  "request_revision",
  "remove",
  "escalate",
  "assign_reviewer",
  "hold_publication",
  "export_evidence",
  "resolve",
]);

const createdAt = timestamp("created_at", { withTimezone: true }).defaultNow().notNull();
const updatedAt = timestamp("updated_at", { withTimezone: true }).defaultNow().notNull();

export const users = pgTable(
  "users",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    email: varchar("email", { length: 255 }).notNull(),
    username: varchar("username", { length: 64 }).notNull(),
    displayName: varchar("display_name", { length: 120 }).notNull(),
    passwordHash: text("password_hash"),
    avatarUrl: text("avatar_url"),
    role: userRoleEnum("role").default("viewer").notNull(),
    status: userStatusEnum("status").default("active").notNull(),
    institutionName: varchar("institution_name", { length: 255 }),
    bio: text("bio"),
    createdAt,
    updatedAt,
  },
  (table) => ({
    emailIdx: uniqueIndex("users_email_unique").on(table.email),
    usernameIdx: uniqueIndex("users_username_unique").on(table.username),
  }),
);

export const sessions = pgTable("sessions", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt,
  ipAddress: varchar("ip_address", { length: 64 }),
  userAgent: text("user_agent"),
});

export const authorProfiles = pgTable("author_profiles", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  fullName: varchar("full_name", { length: 255 }).notNull(),
  headline: varchar("headline", { length: 255 }),
  title: varchar("title", { length: 255 }),
  institution: varchar("institution", { length: 255 }),
  department: varchar("department", { length: 255 }),
  location: varchar("location", { length: 255 }),
  bio: text("bio"),
  avatarUrl: text("avatar_url"),
  verified: boolean("verified").default(false).notNull(),
  website: text("website"),
  emailPublic: varchar("email_public", { length: 255 }),
  orcid: varchar("orcid", { length: 64 }),
  topics: text("topics").array().default([]).notNull(),
  createdAt,
  updatedAt,
});

export const cvEntries = pgTable("cv_entries", {
  id: uuid("id").defaultRandom().primaryKey(),
  authorProfileId: uuid("author_profile_id")
    .references(() => authorProfiles.id, { onDelete: "cascade" })
    .notNull(),
  sectionType: cvSectionTypeEnum("section_type").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  organization: varchar("organization", { length: 255 }),
  startDate: date("start_date"),
  endDate: date("end_date"),
  description: text("description"),
  sortOrder: integer("sort_order").default(0).notNull(),
});

export const labs = pgTable(
  "labs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: varchar("slug", { length: 180 }).notNull(),
    name: varchar("name", { length: 255 }).notNull(),
    institution: varchar("institution", { length: 255 }),
    description: text("description").notNull(),
    verified: boolean("verified").default(false).notNull(),
    heroImageUrl: text("hero_image_url"),
    groupImageUrl: text("group_image_url"),
    website: text("website"),
    location: varchar("location", { length: 255 }),
    createdByUserId: uuid("created_by_user_id")
      .references(() => users.id, { onDelete: "restrict" })
      .notNull(),
    createdAt,
    updatedAt,
  },
  (table) => ({
    slugIdx: uniqueIndex("labs_slug_unique").on(table.slug),
  }),
);

export const labMembers = pgTable("lab_members", {
  id: uuid("id").defaultRandom().primaryKey(),
  labId: uuid("lab_id")
    .references(() => labs.id, { onDelete: "cascade" })
    .notNull(),
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  roleLabel: varchar("role_label", { length: 120 }).notNull(),
  isAdmin: boolean("is_admin").default(false).notNull(),
  joinedAt: timestamp("joined_at", { withTimezone: true }).defaultNow().notNull(),
});

export const papers = pgTable(
  "papers",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: varchar("slug", { length: 220 }).notNull(),
    ownerUserId: uuid("owner_user_id")
      .references(() => users.id, { onDelete: "restrict" })
      .notNull(),
    primaryAuthorProfileId: uuid("primary_author_profile_id").references(() => authorProfiles.id, { onDelete: "set null" }),
    labId: uuid("lab_id").references(() => labs.id, { onDelete: "set null" }),
    title: text("title").notNull(),
    abstractPlain: text("abstract_plain"),
    summaryShort: text("summary_short"),
    sourceType: paperSourceTypeEnum("source_type").notNull(),
    sourceLabel: varchar("source_label", { length: 255 }),
    doi: varchar("doi", { length: 255 }),
    institution: varchar("institution", { length: 255 }),
    status: paperStatusEnum("status").default("draft").notNull(),
    visibility: visibilityEnum("visibility").default("public").notNull(),
    readUrl: text("read_url"),
    thumbnailUrl: text("thumbnail_url"),
    previewDurationSec: integer("preview_duration_sec"),
    verifiedDiscussion: boolean("verified_discussion").default(false).notNull(),
    createdAt,
    updatedAt,
    publishedAt: timestamp("published_at", { withTimezone: true }),
  },
  (table) => ({
    slugIdx: uniqueIndex("papers_slug_unique").on(table.slug),
    doiIdx: uniqueIndex("papers_doi_unique").on(table.doi),
  }),
);

export const paperAuthors = pgTable("paper_authors", {
  id: uuid("id").defaultRandom().primaryKey(),
  paperId: uuid("paper_id")
    .references(() => papers.id, { onDelete: "cascade" })
    .notNull(),
  authorProfileId: uuid("author_profile_id").references(() => authorProfiles.id, { onDelete: "set null" }),
  displayName: varchar("display_name", { length: 255 }).notNull(),
  affiliation: varchar("affiliation", { length: 255 }),
  sortOrder: integer("sort_order").default(0).notNull(),
});

export const paperTags = pgTable("paper_tags", {
  id: uuid("id").defaultRandom().primaryKey(),
  paperId: uuid("paper_id")
    .references(() => papers.id, { onDelete: "cascade" })
    .notNull(),
  tag: varchar("tag", { length: 100 }).notNull(),
});

export const paperAssets = pgTable("paper_assets", {
  id: uuid("id").defaultRandom().primaryKey(),
  paperId: uuid("paper_id")
    .references(() => papers.id, { onDelete: "cascade" })
    .notNull(),
  assetType: paperAssetTypeEnum("asset_type").notNull(),
  storageKey: text("storage_key").notNull(),
  mimeType: varchar("mime_type", { length: 120 }).notNull(),
  fileSizeBytes: integer("file_size_bytes").notNull(),
  createdAt,
});

export const uploadJobs = pgTable("upload_jobs", {
  id: uuid("id").defaultRandom().primaryKey(),
  paperId: uuid("paper_id")
    .references(() => papers.id, { onDelete: "cascade" })
    .notNull(),
  uploadedByUserId: uuid("uploaded_by_user_id")
    .references(() => users.id, { onDelete: "restrict" })
    .notNull(),
  status: uploadJobStatusEnum("status").default("queued").notNull(),
  step: uploadJobStepEnum("step").default("upload").notNull(),
  errorMessage: text("error_message"),
  createdAt,
  updatedAt,
});

export const paperDetails = pgTable("paper_details", {
  id: uuid("id").defaultRandom().primaryKey(),
  paperId: uuid("paper_id")
    .references(() => papers.id, { onDelete: "cascade" })
    .notNull(),
  plainLanguageSummary: text("plain_language_summary"),
  keyClaims: jsonb("key_claims").default([]).notNull(),
  limitations: jsonb("limitations").default([]).notNull(),
  figures: jsonb("figures").default([]).notNull(),
  methods: jsonb("methods").default([]).notNull(),
  reviews: jsonb("reviews").default([]).notNull(),
  generatedAt: timestamp("generated_at", { withTimezone: true }),
});

export const comments = pgTable("comments", {
  id: uuid("id").defaultRandom().primaryKey(),
  paperId: uuid("paper_id")
    .references(() => papers.id, { onDelete: "cascade" })
    .notNull(),
  authorUserId: uuid("author_user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  parentCommentId: uuid("parent_comment_id"),
  body: text("body").notNull(),
  status: commentStatusEnum("status").default("visible").notNull(),
  highlighted: boolean("highlighted").default(false).notNull(),
  createdAt,
  updatedAt,
});

export const commentReactions = pgTable(
  "comment_reactions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    commentId: uuid("comment_id")
      .references(() => comments.id, { onDelete: "cascade" })
      .notNull(),
    userId: uuid("user_id")
      .references(() => users.id, { onDelete: "cascade" })
      .notNull(),
    reactionType: commentReactionTypeEnum("reaction_type").notNull(),
    createdAt,
  },
  (table) => ({
    userCommentIdx: uniqueIndex("comment_reactions_user_comment_unique").on(table.userId, table.commentId),
  }),
);

export const favorites = pgTable("favorites", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  paperId: uuid("paper_id")
    .references(() => papers.id, { onDelete: "cascade" })
    .notNull(),
  createdAt,
});

export const playlists = pgTable("playlists", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  slug: varchar("slug", { length: 180 }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  visibility: visibilityEnum("visibility").default("private").notNull(),
  createdAt,
  updatedAt,
});

export const playlistItems = pgTable("playlist_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  playlistId: uuid("playlist_id")
    .references(() => playlists.id, { onDelete: "cascade" })
    .notNull(),
  paperId: uuid("paper_id")
    .references(() => papers.id, { onDelete: "cascade" })
    .notNull(),
  note: text("note"),
  sortOrder: integer("sort_order").default(0).notNull(),
  addedAt: timestamp("added_at", { withTimezone: true }).defaultNow().notNull(),
});

export const follows = pgTable("follows", {
  id: uuid("id").defaultRandom().primaryKey(),
  followerUserId: uuid("follower_user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  targetType: followTargetTypeEnum("target_type").notNull(),
  targetId: uuid("target_id").notNull(),
  createdAt,
});

export const analyticsEvents = pgTable("analytics_events", {
  id: uuid("id").defaultRandom().primaryKey(),
  actorUserId: uuid("actor_user_id").references(() => users.id, { onDelete: "set null" }),
  entityType: analyticsEntityTypeEnum("entity_type").notNull(),
  entityId: uuid("entity_id").notNull(),
  eventType: analyticsEventTypeEnum("event_type").notNull(),
  createdAt,
});

export const analyticsMetricSets = pgTable("analytics_metric_sets", {
  id: uuid("id").defaultRandom().primaryKey(),
  entityType: analyticsMetricEntityTypeEnum("entity_type").notNull(),
  entityId: varchar("entity_id", { length: 255 }).notNull(),
  periodLabel: varchar("period_label", { length: 120 }).notNull(),
  views: integer("views").default(0).notNull(),
  watchTimeHours: integer("watch_time_hours").default(0).notNull(),
  readThroughRate: integer("read_through_rate").default(0).notNull(),
  discussionActivity: integer("discussion_activity").default(0).notNull(),
  endorsements: integer("endorsements").default(0).notNull(),
  citationsTracked: integer("citations_tracked").default(0).notNull(),
  followerGrowth: integer("follower_growth").default(0).notNull(),
});

export const moderationCases = pgTable("moderation_cases", {
  id: uuid("id").defaultRandom().primaryKey(),
  contentType: moderationContentTypeEnum("content_type").notNull(),
  contentId: uuid("content_id").notNull(),
  contentTitle: text("content_title").notNull(),
  contentOwnerId: uuid("content_owner_id"),
  reasonCategory: moderationReasonCategoryEnum("reason_category").notNull(),
  reasonDetail: text("reason_detail").notNull(),
  severity: moderationSeverityEnum("severity").notNull(),
  source: moderationSourceEnum("source").notNull(),
  status: moderationStatusEnum("status").default("triage").notNull(),
  notes: text("notes"),
  reportCount: integer("report_count").default(0).notNull(),
  createdAt,
  updatedAt,
});

export const moderationActions = pgTable("moderation_actions", {
  id: uuid("id").defaultRandom().primaryKey(),
  caseId: uuid("case_id")
    .references(() => moderationCases.id, { onDelete: "cascade" })
    .notNull(),
  moderatorUserId: uuid("moderator_user_id").references(() => users.id, { onDelete: "set null" }),
  actionType: moderationActionTypeEnum("action_type").notNull(),
  previousStatus: moderationStatusEnum("previous_status").notNull(),
  nextStatus: moderationStatusEnum("next_status").notNull(),
  note: text("note"),
  createdAt,
});
