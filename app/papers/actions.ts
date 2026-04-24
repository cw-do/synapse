"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { analyticsEvents, commentReactions, comments, moderationCases, papers } from "@/lib/db/schema";
import { hasRequiredRole } from "@/lib/auth/authorization";
import { requireSessionUser } from "@/lib/auth/session";

async function getPaperBySlug(slug: string) {
  const [paper] = await db.select({ id: papers.id }).from(papers).where(eq(papers.slug, slug)).limit(1);
  return paper;
}

export async function createCommentAction(formData: FormData) {
  const currentUser = await requireSessionUser();
  const paperSlug = String(formData.get("paperSlug") ?? "");
  const body = String(formData.get("body") ?? "").trim();
  const parentCommentId = String(formData.get("parentCommentId") ?? "").trim() || null;

  if (!paperSlug || !body) {
    return;
  }

  const paper = await getPaperBySlug(paperSlug);
  if (!paper) {
    return;
  }

  await db.insert(comments).values({
    paperId: paper.id,
    authorUserId: currentUser.id,
    parentCommentId,
    body,
    highlighted: false,
    status: "visible",
  });

  await db.insert(analyticsEvents).values({
    actorUserId: currentUser.id,
    entityType: "paper",
    entityId: paper.id,
    eventType: "comment_create",
  });

  revalidatePath(`/papers/${paperSlug}`);
  revalidatePath("/reviews");
  revalidatePath("/analytics");
}

export async function updateCommentAction(formData: FormData) {
  const currentUser = await requireSessionUser();
  const commentId = String(formData.get("commentId") ?? "");
  const paperSlug = String(formData.get("paperSlug") ?? "");
  const body = String(formData.get("body") ?? "").trim();

  if (!commentId || !paperSlug || !body) {
    return;
  }

  const [comment] = await db.select().from(comments).where(eq(comments.id, commentId)).limit(1);
  if (!comment) {
    return;
  }

  if (comment.authorUserId !== currentUser.id && !hasRequiredRole(currentUser.role, ["moderator", "admin"])) {
    return;
  }

  await db
    .update(comments)
    .set({
      body,
      updatedAt: new Date(),
    })
    .where(eq(comments.id, commentId));

  revalidatePath(`/papers/${paperSlug}`);
}

export async function deleteCommentAction(formData: FormData) {
  const currentUser = await requireSessionUser();
  const commentId = String(formData.get("commentId") ?? "");
  const paperSlug = String(formData.get("paperSlug") ?? "");

  if (!commentId || !paperSlug) {
    return;
  }

  const [comment] = await db.select().from(comments).where(eq(comments.id, commentId)).limit(1);
  if (!comment) {
    return;
  }

  if (comment.authorUserId !== currentUser.id && !hasRequiredRole(currentUser.role, ["moderator", "admin"])) {
    return;
  }

  await db
    .update(comments)
    .set({
      status: "removed",
      body: "Comment removed by author or moderator.",
      updatedAt: new Date(),
    })
    .where(eq(comments.id, commentId));

  revalidatePath(`/papers/${paperSlug}`);
  revalidatePath("/reviews");
}

export async function reactToCommentAction(formData: FormData) {
  const currentUser = await requireSessionUser();
  const commentId = String(formData.get("commentId") ?? "");
  const paperSlug = String(formData.get("paperSlug") ?? "");
  const reactionType = String(formData.get("reactionType") ?? "") as "like" | "dislike";

  if (!commentId || !paperSlug || (reactionType !== "like" && reactionType !== "dislike")) {
    return;
  }

  const [existing] = await db
    .select()
    .from(commentReactions)
    .where(and(eq(commentReactions.commentId, commentId), eq(commentReactions.userId, currentUser.id)))
    .limit(1);

  if (existing?.reactionType === reactionType) {
    await db.delete(commentReactions).where(eq(commentReactions.id, existing.id));
  } else if (existing) {
    await db
      .update(commentReactions)
      .set({
        reactionType,
      })
      .where(eq(commentReactions.id, existing.id));
  } else {
    await db.insert(commentReactions).values({
      commentId,
      userId: currentUser.id,
      reactionType,
    });
  }

  revalidatePath(`/papers/${paperSlug}`);
}

export async function reportCommentAction(formData: FormData) {
  const currentUser = await requireSessionUser();
  const commentId = String(formData.get("commentId") ?? "");
  const paperSlug = String(formData.get("paperSlug") ?? "");

  if (!commentId || !paperSlug) {
    return;
  }

  const [existingCase] = await db
    .select()
    .from(moderationCases)
    .where(and(eq(moderationCases.contentType, "comment"), eq(moderationCases.contentId, commentId)))
    .limit(1);

  if (existingCase) {
    await db
      .update(moderationCases)
      .set({
        reportCount: existingCase.reportCount + 1,
        updatedAt: new Date(),
      })
      .where(eq(moderationCases.id, existingCase.id));
  } else {
    await db.insert(moderationCases).values({
      contentType: "comment",
      contentId: commentId,
      contentTitle: `Reported comment on ${paperSlug}`,
      contentOwnerId: currentUser.id,
      reasonCategory: "harassment",
      reasonDetail: "User-submitted report from paper discussion.",
      severity: "medium",
      source: "user_report",
      status: "triage",
      notes: "Created from paper discussion UI.",
      reportCount: 1,
    });
  }

  revalidatePath("/admin/moderation");
  revalidatePath(`/papers/${paperSlug}`);
}
