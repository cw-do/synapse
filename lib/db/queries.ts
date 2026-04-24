import { and, desc, eq, inArray, or, sql } from "drizzle-orm";
import { db } from "@/lib/db/client";
import {
  analyticsEvents,
  analyticsMetricSets,
  authorProfiles,
  commentReactions,
  comments,
  cvEntries,
  favorites,
  follows,
  labMembers,
  labs,
  moderationActions,
  moderationCases,
  paperAssets,
  paperAuthors,
  paperDetails,
  papers,
  paperTags,
  playlists,
  playlistItems,
  uploadJobs,
  users,
} from "@/lib/db/schema";
import {
  analyticsSupportSeed,
  comments as seedComments,
  impactSnapshots,
  moderationSupportSeed,
  paperDetails as seedPaperDetails,
  papers as seedPapers,
  shorts as seedShorts,
  topicChips,
  trendingTopics,
} from "@/lib/data/seed";
import type {
  AnalyticsSupportSeed,
  AnalyticsMetricSet,
  AuthorProfile,
  Comment,
  Lab,
  LabDetailSeed,
  ModerationCase,
  Paper,
  PaperDetailSeed,
  Short,
} from "@/lib/data/types";

type DbPaperRow = typeof papers.$inferSelect;
type AnalyticsSupport = {
  support: AnalyticsSupportSeed;
  chartValues: number[];
  funnel: Array<{
    label: string;
    value: string;
  }>;
};

function mapExternalSourceType(row: DbPaperRow["sourceType"], sourceLabel: string | null): Paper["sourceType"] {
  if (row === "uploaded") {
    return "uploaded";
  }

  const normalizedLabel = (sourceLabel ?? "").toLowerCase();
  if (normalizedLabel.includes("arxiv")) {
    return "arXiv";
  }
  if (normalizedLabel.includes("biorxiv") || normalizedLabel.includes("preprint")) {
    return "bioRxiv";
  }
  return "journal";
}

function toDateLabel(value: Date | null) {
  if (!value) {
    return "Recently";
  }

  return value.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function buildAuthorPresentation(params: {
  username: string;
  user: typeof users.$inferSelect;
  profile: typeof authorProfiles.$inferSelect;
  metrics?: typeof analyticsMetricSets.$inferSelect | null;
  followerCount: number;
  followingCount: number;
}): AuthorProfile {
  const { username, user, profile, metrics, followerCount, followingCount } = params;

  return {
    id: username,
    userId: user.id,
    fullName: profile.fullName,
    title: profile.title ?? profile.headline ?? "Researcher",
    institution: profile.institution ?? user.institutionName ?? "Independent Researcher",
    department: profile.department ?? "Synapse",
    location: profile.location ?? "Remote",
    bio: profile.bio ?? user.bio ?? "",
    avatarUrl: profile.avatarUrl ?? user.avatarUrl ?? "/ui_concept/1.png",
    verified: profile.verified,
    reputationScore: Math.max(70, Math.min(99, 70 + followerCount + (metrics?.discussionActivity ?? 0))),
    followerCount,
    followingCount,
    endorsementCount: metrics?.endorsements ?? 0,
    citationCount: metrics?.citationsTracked ?? 0,
    totalViews: metrics?.views ?? 0,
    topics: profile.topics,
    website: profile.website ?? `https://synapse-demo.dev/authors/${username}`,
    email: profile.emailPublic ?? user.email,
    orcid: profile.orcid ?? "Pending",
  };
}

function buildLabPresentation(params: {
  row: typeof labs.$inferSelect;
  adminName: string | null;
  memberCount: number;
  paperCount: number;
  followerCount: number;
  metrics?: typeof analyticsMetricSets.$inferSelect | null;
}): Lab {
  const { row, adminName, memberCount, paperCount, followerCount, metrics } = params;

  return {
    id: row.slug,
    name: row.name,
    institution: row.institution ?? "Independent Lab",
    description: row.description,
    verified: row.verified,
    heroImageUrl: row.heroImageUrl ?? "/ui_concept/6.png",
    groupImageUrl: row.groupImageUrl ?? "/ui_concept/7.png",
    piName: adminName ?? "Lab Admin",
    tags: seedPapers.flatMap((paper) => paper.tags).filter((tag, index, all) => all.indexOf(tag) === index).slice(0, 4),
    followerCount,
    paperCount,
    datasetCount: Math.max(0, memberCount - 1),
    endorsementCount: metrics?.endorsements ?? 0,
    collaborationCount: memberCount,
  };
}

async function loadPaperPresentationFromRows(rows: DbPaperRow[]): Promise<Paper[]> {
  if (!rows.length) {
    return [];
  }

  const paperIds = rows.map((row) => row.id);
  const authorRows = await db.select().from(paperAuthors).where(inArray(paperAuthors.paperId, paperIds));
  const linkedProfileIds = authorRows.map((row) => row.authorProfileId).filter(Boolean) as string[];
  const tagRows = await db.select().from(paperTags).where(inArray(paperTags.paperId, paperIds));
  const detailRows = await db.select().from(paperDetails).where(inArray(paperDetails.paperId, paperIds));
  const commentCounts = await db
    .select({
      paperId: comments.paperId,
      count: sql<number>`count(*)::int`,
    })
    .from(comments)
    .where(inArray(comments.paperId, paperIds))
    .groupBy(comments.paperId);
  const metricRows = await db
    .select()
    .from(analyticsMetricSets)
    .where(and(eq(analyticsMetricSets.entityType, "paper"), inArray(analyticsMetricSets.entityId, rows.map((row) => row.slug))));

  const authorsByPaper = new Map<string, typeof authorRows>();
  for (const row of authorRows) {
    authorsByPaper.set(row.paperId, [...(authorsByPaper.get(row.paperId) ?? []), row]);
  }

  const tagsByPaper = new Map<string, string[]>();
  for (const row of tagRows) {
    tagsByPaper.set(row.paperId, [...(tagsByPaper.get(row.paperId) ?? []), row.tag]);
  }

  const detailsByPaper = new Map(detailRows.map((row) => [row.paperId, row]));
  const commentsByPaper = new Map(commentCounts.map((row) => [row.paperId, row.count]));
  const metricsBySlug = new Map(metricRows.map((row) => [row.entityId, row]));
  const usernamesByProfileId = new Map<string, string>();
  if (linkedProfileIds.length) {
    const profileUsers = await db
      .select({
        profileId: authorProfiles.id,
        username: users.username,
      })
      .from(authorProfiles)
      .innerJoin(users, eq(authorProfiles.userId, users.id))
      .where(inArray(authorProfiles.id, linkedProfileIds));

    for (const row of profileUsers) {
      usernamesByProfileId.set(row.profileId, row.username);
    }
  }

  return rows.map((row, index) => {
    const detail = detailsByPaper.get(row.id);
    const metric = metricsBySlug.get(row.slug);
    const paperAuthorRows = (authorsByPaper.get(row.id) ?? []).sort((left, right) => left.sortOrder - right.sortOrder);

    return {
      id: row.slug,
      title: row.title,
      slug: row.slug,
      status: row.status,
      authors: paperAuthorRows.map((author) => author.displayName),
      authorIds: paperAuthorRows.map((author) => (author.authorProfileId ? usernamesByProfileId.get(author.authorProfileId) ?? author.id : author.id)),
      institution: row.institution ?? "Unknown institution",
      sourceLabel: row.sourceLabel ?? "Uploaded by authors",
      sourceType: mapExternalSourceType(row.sourceType, row.sourceLabel),
      doi: row.doi,
      abstractPlain: row.abstractPlain ?? row.summaryShort ?? "",
      summaryShort: row.summaryShort ?? row.abstractPlain ?? "",
      tags: tagsByPaper.get(row.id) ?? [],
      thumbnailUrl: row.thumbnailUrl ?? "/ui_concept/1.png",
      previewDurationSec: row.previewDurationSec ?? 30,
      readUrl: `/papers/${row.slug}`,
      verifiedDiscussion: row.verifiedDiscussion,
      trending: index < 3,
      createdAtLabel: toDateLabel(row.createdAt),
      views: metric?.views ?? 0,
      comments: commentsByPaper.get(row.id) ?? 0,
      endorsements: metric?.endorsements ?? 0,
      citationsTracked: metric?.citationsTracked ?? 0,
      claimsCount: Array.isArray(detail?.keyClaims) ? detail.keyClaims.length : 0,
      limitationsCount: Array.isArray(detail?.limitations) ? detail.limitations.length : 0,
    };
  });
}

async function withFallback<T>(fn: () => Promise<T>, fallback: () => T | Promise<T>) {
  try {
    return await fn();
  } catch {
    return fallback();
  }
}

export async function getDiscoverFeedPapersDb() {
  return withFallback(async () => {
    const rows = await db.select().from(papers).orderBy(desc(papers.publishedAt), desc(papers.createdAt));
    return loadPaperPresentationFromRows(rows);
  }, () => seedPapers);
}

export async function getTrendingPapersDb() {
  const all = await getDiscoverFeedPapersDb();
  return [...all]
    .sort((left, right) => (right.views + right.comments + right.endorsements) - (left.views + left.comments + left.endorsements))
    .slice(0, 6);
}

export async function getPaperByIdDb(paperId: string) {
  return withFallback(async () => {
    const row = await db
      .select()
      .from(papers)
      .where(eq(papers.slug, paperId))
      .limit(1);

    if (!row[0]) {
      return undefined;
    }

    return (await loadPaperPresentationFromRows([row[0]]))[0];
  }, () => seedPapers.find((paper) => paper.id === paperId || paper.slug === paperId));
}

export async function getPaperDetailByIdDb(paperId: string): Promise<PaperDetailSeed | undefined> {
  return withFallback(async () => {
    const row = await db
      .select({
        paperId: papers.slug,
        plainSummary: paperDetails.plainLanguageSummary,
        keyClaims: paperDetails.keyClaims,
        limitations: paperDetails.limitations,
        methods: paperDetails.methods,
        figures: paperDetails.figures,
        reviews: paperDetails.reviews,
      })
      .from(paperDetails)
      .innerJoin(papers, eq(paperDetails.paperId, papers.id))
      .where(eq(papers.slug, paperId))
      .limit(1);

    if (!row[0]) {
      return undefined;
    }

    return {
      paperId: row[0].paperId,
      plainSummary: row[0].plainSummary ?? "",
      keyClaims: (row[0].keyClaims as string[]) ?? [],
      limitations: (row[0].limitations as string[]) ?? [],
      methods: (row[0].methods as string[]) ?? [],
      figures: (row[0].figures as string[]) ?? [],
      reviews: (row[0].reviews as string[]) ?? [],
    };
  }, () => seedPaperDetails.find((detail) => detail.paperId === paperId));
}

export async function getShortByPaperIdDb(paperId: string): Promise<Short | undefined> {
  const short = seedShorts.find((item) => item.paperId === paperId);
  if (short) {
    return short;
  }

  const paper = await getPaperByIdDb(paperId);
  if (!paper) {
    return undefined;
  }

  return {
    id: `short-${paper.slug}`,
    paperId: paper.slug,
    title: paper.title,
    previewImageUrl: paper.thumbnailUrl,
    durationSec: paper.previewDurationSec,
    status: "draft",
    style: "default",
    scriptText: paper.summaryShort,
    watchCount: Math.floor(paper.views * 0.4),
    readClickCount: Math.floor(paper.views * 0.15),
  };
}

async function getCommentsForPaperRawDb(paperId: string, currentUserId?: string) {
  const row = await db.select({ id: papers.id }).from(papers).where(eq(papers.slug, paperId)).limit(1);
  if (!row[0]) {
    return [];
  }

  const commentRows = await db
    .select({
      id: comments.id,
      paperId: papers.slug,
      authorUserId: users.id,
      authorName: users.displayName,
      authorRoleLabel: users.role,
      authorAffiliation: users.institutionName,
      avatarUrl: users.avatarUrl,
      body: comments.body,
      createdAt: comments.createdAt,
      highlighted: comments.highlighted,
      replyToId: comments.parentCommentId,
      status: comments.status,
    })
    .from(comments)
    .innerJoin(users, eq(comments.authorUserId, users.id))
    .innerJoin(papers, eq(comments.paperId, papers.id))
    .where(eq(comments.paperId, row[0].id))
    .orderBy(comments.createdAt);

  const reactionRows = commentRows.length
    ? await db
        .select()
        .from(commentReactions)
        .where(inArray(commentReactions.commentId, commentRows.map((comment) => comment.id)))
    : [];

  const replyCounts = new Map<string, number>();
  const reactionCounts = new Map<string, { likes: number; dislikes: number }>();
  const currentUserReactions = new Map<string, "like" | "dislike">();

  for (const comment of commentRows) {
    if (comment.replyToId) {
      replyCounts.set(comment.replyToId, (replyCounts.get(comment.replyToId) ?? 0) + 1);
    }
  }

  for (const reaction of reactionRows) {
    const counts = reactionCounts.get(reaction.commentId) ?? { likes: 0, dislikes: 0 };
    if (reaction.reactionType === "like") {
      counts.likes += 1;
    } else {
      counts.dislikes += 1;
    }
    reactionCounts.set(reaction.commentId, counts);

    if (currentUserId && reaction.userId === currentUserId) {
      currentUserReactions.set(reaction.commentId, reaction.reactionType);
    }
  }

  return commentRows.map((comment) => {
    const counts = reactionCounts.get(comment.id) ?? { likes: 0, dislikes: 0 };
    const currentReaction = currentUserReactions.get(comment.id);

    return {
      id: comment.id,
      paperId: comment.paperId,
      authorUserId: comment.authorUserId,
      authorName: comment.authorName,
      authorRoleLabel: comment.authorRoleLabel[0].toUpperCase() + comment.authorRoleLabel.slice(1),
      authorAffiliation: comment.authorAffiliation ?? "Synapse",
      avatarUrl: comment.avatarUrl ?? "/ui_concept/1.png",
      body: comment.status === "removed" ? "Comment removed by author or moderator." : comment.body,
      createdAtLabel: toDateLabel(comment.createdAt),
      expertBadge: comment.authorRoleLabel === "researcher" || comment.authorRoleLabel === "moderator" || comment.authorRoleLabel === "admin",
      authorResponse: comment.authorRoleLabel === "researcher",
      highlighted: comment.highlighted,
      status: comment.status,
      replyToId: comment.replyToId,
      likes: counts.likes,
      dislikes: counts.dislikes,
      replies: replyCounts.get(comment.id) ?? 0,
      likedByCurrentUser: currentReaction === "like",
      dislikedByCurrentUser: currentReaction === "dislike",
    } satisfies Comment;
  });
}

export async function getCommentsForPaperDb(paperId: string, currentUserId?: string): Promise<Comment[]> {
  return withFallback(
    async () => getCommentsForPaperRawDb(paperId, currentUserId),
    () =>
      seedComments
        .filter((comment) => comment.paperId === paperId)
        .map((comment) => ({
          ...comment,
          authorUserId: "seed",
          status: "visible" as const,
          likedByCurrentUser: false,
          dislikedByCurrentUser: false,
        })),
  );
}

export async function getCommentsPageForPaperDb(paperId: string, currentUserId: string | undefined, limit: number) {
  const all = await getCommentsForPaperDb(paperId, currentUserId);
  return {
    comments: all.slice(0, limit),
    hasMore: all.length > limit,
    totalCount: all.length,
  };
}

export async function getRelatedPapersDb(paperId: string) {
  const all = await getDiscoverFeedPapersDb();
  const paper = all.find((item) => item.id === paperId || item.slug === paperId);
  if (!paper) {
    return [];
  }

  return all.filter((candidate) => candidate.id !== paper.id && candidate.tags.some((tag) => paper.tags.includes(tag))).slice(0, 3);
}

export async function getAuthorByIdDb(authorId: string): Promise<AuthorProfile | undefined> {
  return withFallback(async () => {
    const row = await db
      .select({
        user: users,
        profile: authorProfiles,
      })
      .from(authorProfiles)
      .innerJoin(users, eq(authorProfiles.userId, users.id))
      .where(eq(users.username, authorId))
      .limit(1);

    if (!row[0]) {
      return undefined;
    }

    const followerCount = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(follows)
      .where(and(eq(follows.targetType, "author"), eq(follows.targetId, row[0].profile.id)))
      .limit(1);
    const followingCount = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(follows)
      .where(eq(follows.followerUserId, row[0].user.id))
      .limit(1);
    const metric = await db
      .select()
      .from(analyticsMetricSets)
      .where(and(eq(analyticsMetricSets.entityType, "author"), eq(analyticsMetricSets.entityId, authorId)))
      .limit(1);

    return buildAuthorPresentation({
      username: row[0].user.username,
      user: row[0].user,
      profile: row[0].profile,
      metrics: metric[0],
      followerCount: followerCount[0]?.count ?? 0,
      followingCount: followingCount[0]?.count ?? 0,
    });
  }, async () => {
    const { getAuthorById } = await import("@/lib/data/selectors");
    return getAuthorById(authorId);
  });
}

export async function getTopAuthorsDb() {
  return withFallback(async () => {
    const rows = await db
      .select({
        user: users,
        profile: authorProfiles,
      })
      .from(authorProfiles)
      .innerJoin(users, eq(authorProfiles.userId, users.id));

    const hydrated = await Promise.all(rows.map((row) => getAuthorByIdDb(row.user.username)));
    return hydrated.filter(Boolean).slice(0, 3) as AuthorProfile[];
  }, async () => {
    const { getTopAuthors } = await import("@/lib/data/selectors");
    return getTopAuthors();
  });
}

export async function getPapersByAuthorIdDb(authorId: string) {
  return withFallback(async () => {
    const [profile] = await db
      .select({ id: authorProfiles.id })
      .from(authorProfiles)
      .innerJoin(users, eq(authorProfiles.userId, users.id))
      .where(eq(users.username, authorId))
      .limit(1);

    if (!profile) {
      return [];
    }

    const rows = await db
      .selectDistinct({ paper: papers })
      .from(paperAuthors)
      .innerJoin(papers, eq(paperAuthors.paperId, papers.id))
      .where(eq(paperAuthors.authorProfileId, profile.id));

    return loadPaperPresentationFromRows(rows.map((row) => row.paper));
  }, async () => {
    const { getPapersByAuthorId } = await import("@/lib/data/selectors");
    return getPapersByAuthorId(authorId);
  });
}

export async function getAuthorCvEntriesDb(authorId: string) {
  return withFallback(async () => {
    const rows = await db
      .select({
        title: cvEntries.title,
        organization: cvEntries.organization,
        sectionType: cvEntries.sectionType,
        description: cvEntries.description,
      })
      .from(cvEntries)
      .innerJoin(authorProfiles, eq(cvEntries.authorProfileId, authorProfiles.id))
      .innerJoin(users, eq(authorProfiles.userId, users.id))
      .where(eq(users.username, authorId));

    return rows;
  }, async () => []);
}

export async function getLabByIdDb(labId: string): Promise<Lab | undefined> {
  return withFallback(async () => {
    const row = await db.select().from(labs).where(eq(labs.slug, labId)).limit(1);
    if (!row[0]) {
      return undefined;
    }

    const adminMember = await db
      .select({
        displayName: users.displayName,
      })
      .from(labMembers)
      .innerJoin(users, eq(labMembers.userId, users.id))
      .where(and(eq(labMembers.labId, row[0].id), eq(labMembers.isAdmin, true)))
      .limit(1);
    const memberCount = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(labMembers)
      .where(eq(labMembers.labId, row[0].id))
      .limit(1);
    const paperCount = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(papers)
      .where(eq(papers.labId, row[0].id))
      .limit(1);
    const followerCount = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(follows)
      .where(and(eq(follows.targetType, "lab"), eq(follows.targetId, row[0].id)))
      .limit(1);
    const metric = await db
      .select()
      .from(analyticsMetricSets)
      .where(and(eq(analyticsMetricSets.entityType, "lab"), eq(analyticsMetricSets.entityId, labId)))
      .limit(1);

    return buildLabPresentation({
      row: row[0],
      adminName: adminMember[0]?.displayName ?? null,
      memberCount: memberCount[0]?.count ?? 0,
      paperCount: paperCount[0]?.count ?? 0,
      followerCount: followerCount[0]?.count ?? 0,
      metrics: metric[0],
    });
  }, async () => {
    const { getLabById } = await import("@/lib/data/selectors");
    return getLabById(labId);
  });
}

export async function getLabDetailByIdDb(labId: string): Promise<LabDetailSeed | undefined> {
  const detail = {
    collaborators: ["Northbridge Institute of Technology", "Atlas Wet Lab", "Synapse"],
    fundingSnapshot: ["Internal innovation grant", "Materials discovery collaboration"],
    researchThemes: ["AI/ML", "Biology", "Materials", "Autonomous discovery"],
    openRoles: ["Research engineer", "Scientific writer"],
    upcomingEvents: ["Lab publication review", "Weekly methods seminar"],
  };

  return withFallback(async () => {
    const lab = await getLabByIdDb(labId);
    if (!lab) {
      return undefined;
    }
    return {
      labId: lab.id,
      ...detail,
    };
  }, async () => {
    const { getLabDetailById } = await import("@/lib/data/selectors");
    return getLabDetailById(labId);
  });
}

export async function getPapersByLabIdDb(labId: string) {
  return withFallback(async () => {
    const labRow = await db.select().from(labs).where(eq(labs.slug, labId)).limit(1);
    if (!labRow[0]) {
      return [];
    }
    const rows = await db.select().from(papers).where(eq(papers.labId, labRow[0].id)).orderBy(desc(papers.publishedAt), desc(papers.createdAt));
    return loadPaperPresentationFromRows(rows);
  }, async () => {
    const { getPapersByLabId } = await import("@/lib/data/selectors");
    return getPapersByLabId(labId);
  });
}

function percentage(current: number, previous: number) {
  if (!previous) {
    return current ? 100 : 0;
  }

  return Math.round(((current - previous) / previous) * 100);
}

async function buildAnalyticsMetrics(params: {
  label: string;
  paperIds?: string[];
  directEventEntityType?: "author" | "lab";
  directEventEntityId?: string;
  followTargetType?: "author" | "lab";
  followTargetId?: string;
}): Promise<AnalyticsMetricSet> {
  const now = Date.now();
  const last30Start = now - 1000 * 60 * 60 * 24 * 30;
  const previous30Start = now - 1000 * 60 * 60 * 24 * 60;
  const paperIds = params.paperIds ?? [];

  const eventConditions = [];
  if (paperIds.length) {
    eventConditions.push(and(eq(analyticsEvents.entityType, "paper"), inArray(analyticsEvents.entityId, paperIds)));
  }
  if (params.directEventEntityType && params.directEventEntityId) {
    eventConditions.push(and(eq(analyticsEvents.entityType, params.directEventEntityType), eq(analyticsEvents.entityId, params.directEventEntityId)));
  }

  const events = eventConditions.length ? await db.select().from(analyticsEvents).where(or(...eventConditions)!) : [];
  const commentRows = paperIds.length ? await db.select().from(comments).where(inArray(comments.paperId, paperIds)) : [];
  const favoriteRows = paperIds.length ? await db.select().from(favorites).where(inArray(favorites.paperId, paperIds)) : [];
  const relevantPapers = paperIds.length ? await db.select().from(papers).where(inArray(papers.id, paperIds)) : [];
  const followRows =
    params.followTargetType && params.followTargetId
      ? await db
          .select()
          .from(follows)
          .where(and(eq(follows.targetType, params.followTargetType), eq(follows.targetId, params.followTargetId)))
      : [];

  const currentEvents = events.filter((event) => new Date(event.createdAt).getTime() >= last30Start);
  const currentFollows = followRows.filter((row) => new Date(row.createdAt).getTime() >= last30Start).length;
  const previousFollows = followRows.filter((row) => {
    const timestamp = new Date(row.createdAt).getTime();
    return timestamp >= previous30Start && timestamp < last30Start;
  }).length;

  const views = currentEvents.filter((event) => event.eventType === "view").length;
  const openPdf = currentEvents.filter((event) => event.eventType === "open_pdf").length;
  const commentsCount = commentRows.filter((comment) => comment.status === "visible").length;
  const favoritesCount = favoriteRows.length;

  return {
    id: `${params.label}-${params.directEventEntityId ?? (paperIds.join("-") || "global")}`,
    entityType: params.directEventEntityType ?? (paperIds.length ? "paper" : "global"),
    entityId: params.directEventEntityId ?? params.label,
    periodLabel: "Last 30 days",
    views,
    watchTimeHours: Math.max(1, Math.round((views * 18 + openPdf * 240) / 3600)),
    readThroughRate: views ? Math.round((openPdf / views) * 100) : 0,
    discussionActivity: commentsCount,
    endorsements: favoritesCount,
    citationsTracked: relevantPapers.filter((paper) => Boolean(paper.doi)).length,
    followerGrowth: percentage(currentFollows, previousFollows),
  };
}

export async function getAnalyticsSummaryDb(): Promise<AnalyticsMetricSet | undefined> {
  return withFallback(async () => {
    const paperRows = await db.select({ id: papers.id }).from(papers);
    return buildAnalyticsMetrics({
      label: "global",
      paperIds: paperRows.map((row) => row.id),
    });
  }, async () => {
    const { getAnalyticsSummary } = await import("@/lib/data/selectors");
    return getAnalyticsSummary();
  });
}

export async function getAnalyticsForEntityDb(entityType: "author" | "paper" | "lab", entityId: string): Promise<AnalyticsMetricSet | undefined> {
  return withFallback(async () => {
    if (entityType === "paper") {
      const [paper] = await db.select({ id: papers.id }).from(papers).where(eq(papers.slug, entityId)).limit(1);
      if (!paper) {
        return undefined;
      }
      return buildAnalyticsMetrics({ label: entityId, paperIds: [paper.id] });
    }

    if (entityType === "author") {
      const [profile] = await db
        .select({ id: authorProfiles.id })
        .from(authorProfiles)
        .innerJoin(users, eq(authorProfiles.userId, users.id))
        .where(eq(users.username, entityId))
        .limit(1);
      if (!profile) {
        return undefined;
      }
      const authoredPaperRows = await db.select({ paperId: paperAuthors.paperId }).from(paperAuthors).where(eq(paperAuthors.authorProfileId, profile.id));
      return buildAnalyticsMetrics({
        label: entityId,
        paperIds: authoredPaperRows.map((row) => row.paperId),
        directEventEntityType: "author",
        directEventEntityId: profile.id,
        followTargetType: "author",
        followTargetId: profile.id,
      });
    }

    const [lab] = await db.select({ id: labs.id }).from(labs).where(eq(labs.slug, entityId)).limit(1);
    if (!lab) {
      return undefined;
    }
    const labPaperRows = await db.select({ id: papers.id }).from(papers).where(eq(papers.labId, lab.id));
    return buildAnalyticsMetrics({
      label: entityId,
      paperIds: labPaperRows.map((row) => row.id),
      directEventEntityType: "lab",
      directEventEntityId: lab.id,
      followTargetType: "lab",
      followTargetId: lab.id,
    });
  }, async () => {
    const { getAnalyticsForEntity } = await import("@/lib/data/selectors");
    return getAnalyticsForEntity(entityType, entityId);
  });
}

export async function getAnalyticsSupportDb(): Promise<AnalyticsSupport> {
  return withFallback(async () => {
    const paperRows = await db.select().from(papers).orderBy(desc(papers.publishedAt), desc(papers.createdAt));
    const paperPresentations = await loadPaperPresentationFromRows(paperRows);
    const events = await db.select().from(analyticsEvents);
    const tagRows = await db.select().from(paperTags);
    const userRows = await db.select({ institutionName: users.institutionName }).from(users);
    const summary = await getAnalyticsSummaryDb();
    const openPdfCount = events.filter((event) => event.eventType === "open_pdf").length;
    const viewCount = events.filter((event) => event.eventType === "view").length;

    const topContent = paperPresentations.slice(0, 5).map((paper) => ({
      label: paper.title,
      metric: "Paper views",
      value: `${paper.views.toLocaleString()} views`,
    }));

    const topTags = Array.from(
      tagRows.reduce((map, row) => map.set(row.tag, (map.get(row.tag) ?? 0) + 1), new Map<string, number>()),
    )
      .sort((left, right) => right[1] - left[1])
      .slice(0, 4);
    const totalTags = topTags.reduce((sum, [, count]) => sum + count, 0) || 1;

    const regions = Array.from(
      userRows.reduce((map, row) => {
        const key = row.institutionName?.split(",").at(-1)?.trim() || "Remote";
        map.set(key, (map.get(key) ?? 0) + 1);
        return map;
      }, new Map<string, number>()),
    )
      .sort((left, right) => right[1] - left[1])
      .slice(0, 4);
    const totalRegions = regions.reduce((sum, [, count]) => sum + count, 0) || 1;

    const trafficSources = [
      { label: "Paper page views", percentage: viewCount ? Math.round((viewCount / Math.max(viewCount + openPdfCount, 1)) * 100) : 0 },
      { label: "PDF opens", percentage: openPdfCount ? Math.round((openPdfCount / Math.max(viewCount + openPdfCount, 1)) * 100) : 0 },
      {
        label: "Favorites and playlists",
        percentage: Math.max(0, 100 - (viewCount ? Math.round((viewCount / Math.max(viewCount + openPdfCount, 1)) * 100) : 0) - (openPdfCount ? Math.round((openPdfCount / Math.max(viewCount + openPdfCount, 1)) * 100) : 0)),
      },
    ];

    return {
      support: {
        topContent,
        audienceByField: topTags.map(([label, count]) => ({ label, percentage: Math.round((count / totalTags) * 100) })),
        audienceByRegion: regions.map(([label, count]) => ({ label, percentage: Math.round((count / totalRegions) * 100) })),
        trafficSources,
        insights: [
          `${paperPresentations[0]?.title ?? "Leading paper"} is currently pacing the strongest combined view and discussion volume.`,
          `${summary?.readThroughRate ?? 0}% of tracked paper views are converting into PDF opens.`,
          `${summary?.discussionActivity ?? 0} visible comments are contributing to the current review surface.`,
        ],
        recommendations: [
          "Promote recent papers with strong favorites but weaker PDF open rates.",
          "Use playlist collection CTAs on feed cards to increase repeat research sessions.",
          "Review high-traffic papers with thin discussion to encourage expert commentary.",
        ],
        comparisonNote: `${summary?.followerGrowth ?? 0}% follower growth versus the previous 30-day period.`,
      },
      chartValues: paperPresentations.slice(0, 12).map((paper) => Math.min(100, Math.max(16, Math.round((paper.views / Math.max(paperPresentations[0]?.views || 1, 1)) * 100)))),
      funnel: [
        { label: "Paper views", value: `${summary?.views ?? 0}` },
        { label: "PDF opens", value: `${openPdfCount}` },
        { label: "Favorites", value: `${summary?.endorsements ?? 0}` },
        { label: "Comments", value: `${summary?.discussionActivity ?? 0}` },
      ],
    };
  }, async () => ({
    support: analyticsSupportSeed,
    chartValues: [32, 48, 44, 62, 58, 74, 68, 83, 76, 92, 88, 100],
    funnel: [
      { label: "Short views", value: "100%" },
      { label: "Full preview watches", value: "64%" },
      { label: "Paper opens", value: "38%" },
      { label: "Read-through completion", value: "22%" },
    ],
  }));
}

export async function getModerationCasesDb(): Promise<ModerationCase[]> {
  return withFallback(async () => {
    const rows = await db.select().from(moderationCases).orderBy(desc(moderationCases.createdAt));
    return rows.map((row) => ({
      id: row.id,
      contentType: row.contentType === "account" || row.contentType === "comment" || row.contentType === "lab" || row.contentType === "playlist" ? row.contentType : "paper",
      contentTitle: row.contentTitle,
      contentOwner: row.contentOwnerId ?? "Unknown",
      reasonCategory: row.reasonCategory.replaceAll("_", " ").replace(/\b\w/g, (char) => char.toUpperCase()) as ModerationCase["reasonCategory"],
      reasonDetail: row.reasonDetail,
      severity: row.severity,
      source: row.source.replaceAll("_", " ").replace(/\b\w/g, (char) => char.toUpperCase()) as ModerationCase["source"],
      status: row.status.replaceAll("_", " ").replace(/\b\w/g, (char) => char.toUpperCase()) as ModerationCase["status"],
      ageLabel: toDateLabel(row.createdAt),
      notes: row.notes ?? "",
      reportCount: row.reportCount,
      doi: null,
    }));
  }, async () => {
    const { getModerationCases } = await import("@/lib/data/selectors");
    return getModerationCases();
  });
}

export async function getModerationSupportDb() {
  return withFallback(
    async () => {
      const [caseCount] = await db.select({ count: sql<number>`count(*)::int` }).from(moderationCases);
      return {
        filters: ["All", "Triage", "Under Review", "Action Needed", "Resolved"],
        policyGuidelines: [
          "Persist every moderator action with a visible audit trail.",
          "Escalate high-severity copyright or fraud reports immediately.",
          `Current queue contains ${caseCount?.count ?? 0} persisted cases.`,
        ],
        reviewerChecklist: [
          "Confirm the reported content and owner match the case record.",
          "Choose a persisted status transition before leaving the queue.",
          "Document why visibility or removal changed for the affected content.",
        ],
      };
    },
    () => moderationSupportSeed,
  );
}

export async function getTopicChipsDb() {
  return withFallback(
    async () => {
      const rows = await db
        .select({
          label: paperTags.tag,
          count: sql<number>`count(*)::int`,
        })
        .from(paperTags)
        .groupBy(paperTags.tag)
        .orderBy(desc(sql`count(*)`));

      return rows.slice(0, 8).map((row) => ({ id: row.label.toLowerCase().replaceAll(/\s+/g, "-"), label: row.label }));
    },
    () => topicChips,
  );
}

export async function getTrendingTopicsDb() {
  return withFallback(
    async () => {
      const rows = await db
        .select({
          label: paperTags.tag,
          count: sql<number>`count(*)::int`,
        })
        .from(paperTags)
        .groupBy(paperTags.tag)
        .orderBy(desc(sql`count(*)`));

      return rows.slice(0, 6).map((row) => ({ label: row.label, momentum: `${row.count} tagged papers` }));
    },
    () => trendingTopics,
  );
}

export async function getImpactSnapshotsDb() {
  return withFallback(
    async () => {
      const [paperCount] = await db.select({ count: sql<number>`count(*)::int` }).from(papers);
      const [authorCount] = await db.select({ count: sql<number>`count(*)::int` }).from(authorProfiles);
      const [commentCount] = await db.select({ count: sql<number>`count(*)::int` }).from(comments);
      const [playlistCount] = await db.select({ count: sql<number>`count(*)::int` }).from(playlists);

      return [
        { label: "Published papers", value: String(paperCount?.count ?? 0), delta: "Persisted paper records now drive core routes." },
        { label: "Research profiles", value: String(authorCount?.count ?? 0), delta: "Living CV and author pages are coming from Postgres." },
        { label: "Discussion comments", value: String(commentCount?.count ?? 0), delta: "Threaded paper discussion is persisted and moderated." },
        { label: "Playlists", value: String(playlistCount?.count ?? 0), delta: "Collections are user-owned and reusable across feeds." },
      ];
    },
    () => impactSnapshots,
  );
}

export async function getFavoritesForUserDb(userId: string) {
  const rows = await db
    .select({ slug: papers.slug })
    .from(favorites)
    .innerJoin(papers, eq(favorites.paperId, papers.id))
    .where(eq(favorites.userId, userId));
  const all = await getDiscoverFeedPapersDb();
  const favoriteSlugs = new Set(rows.map((row) => row.slug));
  return all.filter((paper) => favoriteSlugs.has(paper.slug));
}

export async function getFavoritePaperSlugsForUserDb(userId: string) {
  const rows = await db
    .select({ slug: papers.slug })
    .from(favorites)
    .innerJoin(papers, eq(favorites.paperId, papers.id))
    .where(eq(favorites.userId, userId));
  return rows.map((row) => row.slug);
}

export async function getPlaylistsForUserDb(userId: string) {
  return db.select().from(playlists).where(eq(playlists.userId, userId)).orderBy(desc(playlists.updatedAt));
}

export async function getPlaylistBySlugDb(userId: string, slug: string) {
  const row = await db
    .select()
    .from(playlists)
    .where(and(eq(playlists.userId, userId), eq(playlists.slug, slug)))
    .limit(1);

  if (!row[0]) {
    return undefined;
  }

  const items = await db
    .select({
      id: playlistItems.id,
      sortOrder: playlistItems.sortOrder,
      paperSlug: papers.slug,
    })
    .from(playlistItems)
    .innerJoin(papers, eq(playlistItems.paperId, papers.id))
    .where(eq(playlistItems.playlistId, row[0].id))
    .orderBy(playlistItems.sortOrder);

  const all = await getDiscoverFeedPapersDb();

  return {
    playlist: row[0],
    items: items
      .map((item) => {
        const paper = all.find((candidate) => candidate.slug === item.paperSlug);
        return paper ? { playlistItemId: item.id, paper } : undefined;
      })
      .filter(Boolean) as Array<{ playlistItemId: string; paper: Paper }>,
  };
}

export async function getFollowingFeedForUserDb(userId: string) {
  const followedAuthors = await db
    .select({ targetId: follows.targetId })
    .from(follows)
    .where(and(eq(follows.followerUserId, userId), eq(follows.targetType, "author")));

  const followedLabs = await db
    .select({ targetId: follows.targetId })
    .from(follows)
    .where(and(eq(follows.followerUserId, userId), eq(follows.targetType, "lab")));

  const authorIds = followedAuthors.map((row) => row.targetId);
  const labIds = followedLabs.map((row) => row.targetId);

  if (!authorIds.length && !labIds.length) {
    return [];
  }

  const rows = await db
    .selectDistinct({ paper: papers })
    .from(papers)
    .leftJoin(paperAuthors, eq(paperAuthors.paperId, papers.id))
    .where(
      or(
        labIds.length ? inArray(papers.labId, labIds) : undefined,
        authorIds.length ? inArray(paperAuthors.authorProfileId, authorIds) : undefined,
      )!,
    );

  return loadPaperPresentationFromRows(rows.map((row) => row.paper));
}

export async function getLatestPaperForUserDb(userId: string) {
  const rows = await db.select().from(papers).where(eq(papers.ownerUserId, userId)).orderBy(desc(papers.createdAt)).limit(1);
  if (!rows[0]) {
    return undefined;
  }

  return (await loadPaperPresentationFromRows([rows[0]]))[0];
}

export async function getUserLabsDb(userId: string) {
  return db
    .select({
      id: labs.id,
      slug: labs.slug,
      name: labs.name,
    })
    .from(labMembers)
    .innerJoin(labs, eq(labMembers.labId, labs.id))
    .where(eq(labMembers.userId, userId));
}

export async function getLatestUploadJobForUserDb(userId: string) {
  const [job] = await db
    .select({
      id: uploadJobs.id,
      status: uploadJobs.status,
      step: uploadJobs.step,
      errorMessage: uploadJobs.errorMessage,
      createdAt: uploadJobs.createdAt,
      updatedAt: uploadJobs.updatedAt,
      paperSlug: papers.slug,
      paperTitle: papers.title,
    })
    .from(uploadJobs)
    .innerJoin(papers, eq(uploadJobs.paperId, papers.id))
    .where(eq(uploadJobs.uploadedByUserId, userId))
    .orderBy(desc(uploadJobs.createdAt))
    .limit(1);

  return job;
}

export async function getPaperAssetForSlugDb(paperSlug: string) {
  const [asset] = await db
    .select({
      storageKey: paperAssets.storageKey,
      mimeType: paperAssets.mimeType,
      title: papers.title,
      paperId: papers.id,
      slug: papers.slug,
    })
    .from(paperAssets)
    .innerJoin(papers, eq(paperAssets.paperId, papers.id))
    .where(and(eq(papers.slug, paperSlug), eq(paperAssets.assetType, "pdf")))
    .limit(1);

  return asset;
}

export async function searchCatalogDb(query: string) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return {
      papers: [] as Paper[],
      authors: [] as AuthorProfile[],
      labs: [] as Lab[],
    };
  }

  const allPapers = await getDiscoverFeedPapersDb();
  const allAuthors = await getTopAuthorsDb().then(async (top) => {
    const rows = await db
      .select({ username: users.username })
      .from(users)
      .innerJoin(authorProfiles, eq(authorProfiles.userId, users.id));
    const hydrated = await Promise.all(rows.map((row) => getAuthorByIdDb(row.username)));
    const unique = hydrated.filter(Boolean) as AuthorProfile[];
    return unique.length ? unique : top;
  });
  const labRows = await db.select().from(labs);
  const allLabs = await Promise.all(labRows.map((row) => getLabByIdDb(row.slug)));

  return {
    papers: allPapers.filter((paper) => `${paper.title} ${paper.authors.join(" ")} ${paper.tags.join(" ")}`.toLowerCase().includes(normalized)).slice(0, 5),
    authors: allAuthors.filter((author) => `${author.fullName} ${author.institution} ${author.topics.join(" ")}`.toLowerCase().includes(normalized)).slice(0, 5),
    labs: (allLabs.filter(Boolean) as Lab[]).filter((lab) => `${lab.name} ${lab.institution} ${lab.tags.join(" ")}`.toLowerCase().includes(normalized)).slice(0, 5),
  };
}

export async function getModerationAuditTrailDb(caseIds: string[]) {
  if (!caseIds.length) {
    return new Map<string, Array<{ actionType: string; note: string | null; createdAtLabel: string; nextStatus: string }>>();
  }

  const rows = await db.select().from(moderationActions).where(inArray(moderationActions.caseId, caseIds)).orderBy(desc(moderationActions.createdAt));
  const grouped = new Map<string, Array<{ actionType: string; note: string | null; createdAtLabel: string; nextStatus: string }>>();

  for (const row of rows) {
    grouped.set(row.caseId, [
      ...(grouped.get(row.caseId) ?? []),
      {
        actionType: row.actionType.replaceAll("_", " "),
        note: row.note,
        createdAtLabel: toDateLabel(row.createdAt),
        nextStatus: row.nextStatus.replaceAll("_", " "),
      },
    ]);
  }

  return grouped;
}
