"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { comments, labs, moderationActions, moderationCases, papers, playlists } from "@/lib/db/schema";
import { hasRequiredRole } from "@/lib/auth/authorization";
import { requireSessionUser } from "@/lib/auth/session";

function resolveNextStatus(actionType: string) {
  switch (actionType) {
    case "approve":
    case "resolve":
      return "resolved" as const;
    case "request_revision":
    case "hold_publication":
      return "action_needed" as const;
    case "escalate":
      return "escalated" as const;
    case "assign_reviewer":
      return "under_review" as const;
    case "remove":
      return "resolved" as const;
    case "export_evidence":
      return "under_review" as const;
    default:
      return "under_review" as const;
  }
}

export async function updateModerationCaseAction(formData: FormData) {
  const currentUser = await requireSessionUser();
  if (!hasRequiredRole(currentUser.role, ["moderator", "admin"])) {
    redirect("/discover");
  }

  const caseId = String(formData.get("caseId") ?? "");
  const actionType = String(formData.get("actionType") ?? "");
  const note = String(formData.get("note") ?? "").trim() || null;

  const [existingCase] = await db.select().from(moderationCases).where(eq(moderationCases.id, caseId)).limit(1);
  if (!existingCase) {
    return;
  }

  const nextStatus = resolveNextStatus(actionType);

  await db
    .update(moderationCases)
    .set({
      status: nextStatus,
      notes: note ?? existingCase.notes,
      updatedAt: new Date(),
    })
    .where(eq(moderationCases.id, existingCase.id));

  await db.insert(moderationActions).values({
    caseId: existingCase.id,
    moderatorUserId: currentUser.id,
    actionType: actionType as "approve" | "request_revision" | "remove" | "escalate" | "assign_reviewer" | "hold_publication" | "export_evidence" | "resolve",
    previousStatus: existingCase.status,
    nextStatus,
    note,
  });

  if (actionType === "remove") {
    if (existingCase.contentType === "comment") {
      await db
        .update(comments)
        .set({
          status: "removed",
          body: "Comment removed by moderation.",
          updatedAt: new Date(),
        })
        .where(eq(comments.id, existingCase.contentId));
    }

    if (existingCase.contentType === "paper") {
      await db
        .update(papers)
        .set({
          status: "archived",
          visibility: "private",
          updatedAt: new Date(),
        })
        .where(eq(papers.id, existingCase.contentId));
    }

    if (existingCase.contentType === "lab") {
      await db
        .update(labs)
        .set({
          verified: false,
          updatedAt: new Date(),
        })
        .where(eq(labs.id, existingCase.contentId));
    }

    if (existingCase.contentType === "playlist") {
      await db
        .update(playlists)
        .set({
          visibility: "private",
          updatedAt: new Date(),
        })
        .where(eq(playlists.id, existingCase.contentId));
    }
  }

  if (actionType === "hold_publication" && existingCase.contentType === "paper") {
    await db
      .update(papers)
      .set({
        visibility: "private",
        updatedAt: new Date(),
      })
      .where(eq(papers.id, existingCase.contentId));
  }

  revalidatePath("/admin/moderation");
  revalidatePath("/analytics");
}
