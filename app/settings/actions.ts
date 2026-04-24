"use server";

import { and, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import slugify from "slugify";
import { db } from "@/lib/db/client";
import { authorProfiles, cvEntries, labMembers, labs, papers, users } from "@/lib/db/schema";
import { ensureAuthorProfileForUser } from "@/lib/auth/profile";
import { requireSessionUser } from "@/lib/auth/session";

export async function updateProfileAction(formData: FormData) {
  const currentUser = await requireSessionUser();
  const displayName = String(formData.get("displayName") ?? "").trim();
  const institutionName = String(formData.get("institutionName") ?? "").trim() || null;
  const headline = String(formData.get("headline") ?? "").trim() || null;
  const title = String(formData.get("title") ?? "").trim() || null;
  const department = String(formData.get("department") ?? "").trim() || null;
  const location = String(formData.get("location") ?? "").trim() || null;
  const website = String(formData.get("website") ?? "").trim() || null;
  const emailPublic = String(formData.get("emailPublic") ?? "").trim() || null;
  const orcid = String(formData.get("orcid") ?? "").trim() || null;
  const topics = String(formData.get("topics") ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 10);
  const bio = String(formData.get("bio") ?? "").trim() || null;
  const avatarUrl = String(formData.get("avatarUrl") ?? "").trim() || null;

  if (!displayName) {
    redirect("/settings?error=invalid");
  }

  await db
    .update(users)
    .set({
      displayName,
      institutionName,
      bio,
      avatarUrl,
      updatedAt: new Date(),
    })
    .where(eq(users.id, currentUser.id));

  const profile = await ensureAuthorProfileForUser(currentUser.id);

  await db
    .update(authorProfiles)
    .set({
      fullName: displayName,
      headline,
      title,
      institution: institutionName,
      department,
      location,
      website,
      emailPublic,
      orcid,
      topics,
      bio,
      avatarUrl,
      updatedAt: new Date(),
    })
    .where(eq(authorProfiles.id, profile.id));

  redirect("/settings?updated=1");
}

export async function addCvEntryAction(formData: FormData) {
  const currentUser = await requireSessionUser();
  const sectionType = String(formData.get("sectionType") ?? "").trim() as
    | "education"
    | "appointment"
    | "publication"
    | "award"
    | "grant"
    | "talk"
    | "media"
    | "service";
  const title = String(formData.get("title") ?? "").trim();
  const organization = String(formData.get("organization") ?? "").trim() || null;
  const startDate = String(formData.get("startDate") ?? "").trim() || null;
  const endDate = String(formData.get("endDate") ?? "").trim() || null;
  const description = String(formData.get("description") ?? "").trim() || null;

  if (!title || !sectionType) {
    redirect("/settings?error=cv");
  }

  const profile = await ensureAuthorProfileForUser(currentUser.id);

  await db.insert(cvEntries).values({
    authorProfileId: profile.id,
    sectionType,
    title,
    organization,
    startDate,
    endDate,
    description,
    sortOrder: Date.now(),
  });

  redirect("/settings?updated=cv");
}

export async function updateCvEntryAction(formData: FormData) {
  const currentUser = await requireSessionUser();
  const entryId = String(formData.get("entryId") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const organization = String(formData.get("organization") ?? "").trim() || null;
  const description = String(formData.get("description") ?? "").trim() || null;
  const startDate = String(formData.get("startDate") ?? "").trim() || null;
  const endDate = String(formData.get("endDate") ?? "").trim() || null;

  if (!entryId || !title) {
    redirect("/settings?error=cv");
  }

  const profile = await ensureAuthorProfileForUser(currentUser.id);
  const [entry] = await db
    .select({ id: cvEntries.id })
    .from(cvEntries)
    .where(and(eq(cvEntries.id, entryId), eq(cvEntries.authorProfileId, profile.id)))
    .limit(1);

  if (!entry) {
    redirect("/settings?error=cv");
  }

  await db
    .update(cvEntries)
    .set({
      title,
      organization,
      description,
      startDate,
      endDate,
    })
    .where(eq(cvEntries.id, entryId));

  redirect("/settings?updated=cv-edit");
}

export async function deleteCvEntryAction(formData: FormData) {
  const currentUser = await requireSessionUser();
  const entryId = String(formData.get("entryId") ?? "");

  const profile = await ensureAuthorProfileForUser(currentUser.id);
  await db.delete(cvEntries).where(and(eq(cvEntries.id, entryId), eq(cvEntries.authorProfileId, profile.id)));

  redirect("/settings?updated=cv-delete");
}

async function requireLabAdmin(labId: string, userId: string) {
  const [membership] = await db
    .select()
    .from(labMembers)
    .where(and(eq(labMembers.labId, labId), eq(labMembers.userId, userId)))
    .limit(1);

  if (!membership || !membership.isAdmin) {
    redirect("/settings?error=lab-permission");
  }

  return membership;
}

export async function createLabAction(formData: FormData) {
  const currentUser = await requireSessionUser();
  const name = String(formData.get("name") ?? "").trim();
  const institution = String(formData.get("institution") ?? "").trim() || null;
  const description = String(formData.get("description") ?? "").trim();
  const location = String(formData.get("location") ?? "").trim() || null;

  if (!name || !description) {
    redirect("/settings?error=lab");
  }

  const slug = `${slugify(name, { lower: true, strict: true }) || "lab"}-${Date.now().toString().slice(-5)}`;
  const [lab] = await db
    .insert(labs)
    .values({
      slug,
      name,
      institution,
      description,
      location,
      createdByUserId: currentUser.id,
      verified: false,
    })
    .returning({ id: labs.id });

  await db.insert(labMembers).values({
    labId: lab.id,
    userId: currentUser.id,
    roleLabel: "Lab Admin",
    isAdmin: true,
  });

  redirect("/settings?updated=lab");
}

export async function addLabMemberAction(formData: FormData) {
  const currentUser = await requireSessionUser();
  const labId = String(formData.get("labId") ?? "");
  const username = String(formData.get("username") ?? "").trim().toLowerCase();
  const roleLabel = String(formData.get("roleLabel") ?? "").trim() || "Member";
  const isAdmin = String(formData.get("isAdmin") ?? "") === "true";

  await requireLabAdmin(labId, currentUser.id);

  const [targetUser] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.username, username))
    .limit(1);

  if (!targetUser) {
    redirect("/settings?error=lab-member");
  }

  const [existingMembership] = await db
    .select({ id: labMembers.id })
    .from(labMembers)
    .where(and(eq(labMembers.labId, labId), eq(labMembers.userId, targetUser.id)))
    .limit(1);

  if (existingMembership) {
    await db
      .update(labMembers)
      .set({
        roleLabel,
        isAdmin,
      })
      .where(eq(labMembers.id, existingMembership.id));
  } else {
    await db.insert(labMembers).values({
      labId,
      userId: targetUser.id,
      roleLabel,
      isAdmin,
    });
  }

  redirect("/settings?updated=member");
}

export async function updateLabAction(formData: FormData) {
  const currentUser = await requireSessionUser();
  const labId = String(formData.get("labId") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const institution = String(formData.get("institution") ?? "").trim() || null;
  const location = String(formData.get("location") ?? "").trim() || null;
  const website = String(formData.get("website") ?? "").trim() || null;
  const description = String(formData.get("description") ?? "").trim();

  if (!labId || !name || !description) {
    redirect("/settings?error=lab");
  }

  await requireLabAdmin(labId, currentUser.id);

  await db
    .update(labs)
    .set({
      name,
      institution,
      location,
      website,
      description,
      updatedAt: new Date(),
    })
    .where(eq(labs.id, labId));

  redirect("/settings?updated=lab-edit");
}

export async function removeLabMemberAction(formData: FormData) {
  const currentUser = await requireSessionUser();
  const labId = String(formData.get("labId") ?? "");
  const memberUserId = String(formData.get("memberUserId") ?? "");

  if (!labId || !memberUserId) {
    redirect("/settings?error=lab-member");
  }

  await requireLabAdmin(labId, currentUser.id);

  const memberRows = await db
    .select()
    .from(labMembers)
    .where(eq(labMembers.labId, labId));
  const adminCount = memberRows.filter((row) => row.isAdmin).length;
  const targetMembership = memberRows.find((row) => row.userId === memberUserId);

  if (targetMembership?.isAdmin && adminCount <= 1) {
    redirect("/settings?error=last-admin");
  }

  await db.delete(labMembers).where(and(eq(labMembers.labId, labId), eq(labMembers.userId, memberUserId)));
  redirect("/settings?updated=member-remove");
}

export async function assignPaperToLabAction(formData: FormData) {
  const currentUser = await requireSessionUser();
  const labId = String(formData.get("labId") ?? "");
  const paperId = String(formData.get("paperId") ?? "");

  if (!labId || !paperId) {
    redirect("/settings?error=lab-paper");
  }

  await requireLabAdmin(labId, currentUser.id);

  const [paper] = await db
    .select({ id: papers.id })
    .from(papers)
    .where(and(eq(papers.id, paperId), eq(papers.ownerUserId, currentUser.id)))
    .limit(1);

  if (!paper) {
    redirect("/settings?error=lab-paper");
  }

  await db
    .update(papers)
    .set({
      labId,
      updatedAt: new Date(),
    })
    .where(eq(papers.id, paperId));

  redirect("/settings?updated=lab-paper");
}

export async function removePaperFromLabAction(formData: FormData) {
  const currentUser = await requireSessionUser();
  const labId = String(formData.get("labId") ?? "");
  const paperId = String(formData.get("paperId") ?? "");

  if (!labId || !paperId) {
    redirect("/settings?error=lab-paper");
  }

  await requireLabAdmin(labId, currentUser.id);

  await db
    .update(papers)
    .set({
      labId: null,
      updatedAt: new Date(),
    })
    .where(and(eq(papers.id, paperId), eq(papers.labId, labId), eq(papers.ownerUserId, currentUser.id)));

  redirect("/settings?updated=lab-paper-remove");
}
