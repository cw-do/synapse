import { eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { authorProfiles, users } from "@/lib/db/schema";

export async function ensureAuthorProfileForUser(userId: string) {
  const [existingProfile] = await db
    .select()
    .from(authorProfiles)
    .where(eq(authorProfiles.userId, userId))
    .limit(1);

  if (existingProfile) {
    return existingProfile;
  }

  const [user] = await db
    .select({
      displayName: users.displayName,
      institutionName: users.institutionName,
      bio: users.bio,
      avatarUrl: users.avatarUrl,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  const [createdProfile] = await db
    .insert(authorProfiles)
    .values({
      userId,
      fullName: user?.displayName ?? "Researcher",
      institution: user?.institutionName ?? null,
      bio: user?.bio ?? null,
      avatarUrl: user?.avatarUrl ?? null,
      verified: false,
      topics: [],
    })
    .returning();

  return createdProfile;
}
