"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/lib/db/client";
import { authorProfiles, users } from "@/lib/db/schema";
import { requireSessionUser } from "@/lib/auth/session";

export async function updateProfileAction(formData: FormData) {
  const currentUser = await requireSessionUser();
  const displayName = String(formData.get("displayName") ?? "").trim();
  const institutionName = String(formData.get("institutionName") ?? "").trim() || null;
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

  const [profile] = await db
    .select({ id: authorProfiles.id })
    .from(authorProfiles)
    .where(eq(authorProfiles.userId, currentUser.id))
    .limit(1);

  if (profile) {
    await db
      .update(authorProfiles)
      .set({
        fullName: displayName,
        institution: institutionName,
        bio,
        avatarUrl,
        updatedAt: new Date(),
      })
      .where(eq(authorProfiles.id, profile.id));
  } else {
    await db.insert(authorProfiles).values({
      userId: currentUser.id,
      fullName: displayName,
      institution: institutionName,
      bio,
      avatarUrl,
      verified: false,
      topics: [],
    });
  }

  redirect("/settings?updated=1");
}
