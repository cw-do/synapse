"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, desc, eq } from "drizzle-orm";
import slugify from "slugify";
import { db } from "@/lib/db/client";
import { analyticsEvents, authorProfiles, favorites, follows, labs, papers, playlists, playlistItems, users } from "@/lib/db/schema";
import { requireSessionUser } from "@/lib/auth/session";

export async function toggleFavoriteAction(formData: FormData) {
  const currentUser = await requireSessionUser();
  const paperSlug = String(formData.get("paperSlug") ?? "");

  const [paper] = await db.select({ id: papers.id }).from(papers).where(eq(papers.slug, paperSlug)).limit(1);
  if (!paper) {
    return;
  }

  const [existing] = await db
    .select({ id: favorites.id })
    .from(favorites)
    .where(and(eq(favorites.userId, currentUser.id), eq(favorites.paperId, paper.id)))
    .limit(1);

  if (existing) {
    await db.delete(favorites).where(eq(favorites.id, existing.id));
  } else {
    await db.insert(favorites).values({
      userId: currentUser.id,
      paperId: paper.id,
    });
    await db.insert(analyticsEvents).values({
      actorUserId: currentUser.id,
      entityType: "paper",
      entityId: paper.id,
      eventType: "favorite_add",
    });
  }

  revalidatePath(`/papers/${paperSlug}`);
  revalidatePath("/favorites");
  revalidatePath("/discover");
}

export async function followEntityAction(formData: FormData) {
  const currentUser = await requireSessionUser();
  const targetType = String(formData.get("targetType") ?? "") as "author" | "lab" | "user";
  const targetId = String(formData.get("targetId") ?? "").trim();
  const redirectPath = String(formData.get("redirectPath") ?? "/discover");

  let resolvedTargetId = targetId;
  if (targetType === "user") {
    const [user] = await db.select({ id: users.id }).from(users).where(eq(users.username, targetId)).limit(1);
    resolvedTargetId = user?.id ?? targetId;
  }
  if (targetType === "author") {
    const [author] = await db
      .select({ id: authorProfiles.id })
      .from(authorProfiles)
      .innerJoin(users, eq(authorProfiles.userId, users.id))
      .where(eq(users.username, targetId))
      .limit(1);
    resolvedTargetId = author?.id ?? targetId;
  }
  if (targetType === "lab") {
    const [lab] = await db.select({ id: labs.id }).from(labs).where(eq(labs.slug, targetId)).limit(1);
    resolvedTargetId = lab?.id ?? targetId;
  }

  const [existing] = await db
    .select({ id: follows.id })
    .from(follows)
    .where(and(eq(follows.followerUserId, currentUser.id), eq(follows.targetType, targetType), eq(follows.targetId, resolvedTargetId)))
    .limit(1);

  if (existing) {
    await db.delete(follows).where(eq(follows.id, existing.id));
  } else {
    await db.insert(follows).values({
      followerUserId: currentUser.id,
      targetType,
      targetId: resolvedTargetId,
    });
    if (targetType !== "user") {
      await db.insert(analyticsEvents).values({
        actorUserId: currentUser.id,
        entityType: targetType === "lab" ? "lab" : "author",
        entityId: resolvedTargetId,
        eventType: "follow",
      });
    }
  }

  revalidatePath(redirectPath);
  revalidatePath("/following");
}

export async function createPlaylistAction(formData: FormData) {
  const currentUser = await requireSessionUser();
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim() || null;
  const visibility = String(formData.get("visibility") ?? "public") === "private" ? "private" : "public";

  if (!title) {
    return;
  }

  const baseSlug = slugify(title, { lower: true, strict: true }) || "playlist";

  await db.insert(playlists).values({
    userId: currentUser.id,
    slug: `${baseSlug}-${Date.now().toString().slice(-5)}`,
    title,
    description,
    visibility,
  });

  revalidatePath("/playlists");
}

export async function addToPlaylistAction(formData: FormData) {
  const currentUser = await requireSessionUser();
  const paperSlug = String(formData.get("paperSlug") ?? "");
  const playlistId = String(formData.get("playlistId") ?? "");

  const [paper] = await db.select({ id: papers.id }).from(papers).where(eq(papers.slug, paperSlug)).limit(1);
  if (!paper || !playlistId) {
    return;
  }

  const [playlist] = await db
    .select({ id: playlists.id })
    .from(playlists)
    .where(and(eq(playlists.id, playlistId), eq(playlists.userId, currentUser.id)))
    .limit(1);

  if (!playlist) {
    return;
  }

  const [existing] = await db
    .select({ id: playlistItems.id })
    .from(playlistItems)
    .where(and(eq(playlistItems.playlistId, playlist.id), eq(playlistItems.paperId, paper.id)))
    .limit(1);

  if (!existing) {
    const [maxSort] = await db
    .select({ value: playlistItems.sortOrder })
    .from(playlistItems)
    .where(eq(playlistItems.playlistId, playlist.id))
    .orderBy(desc(playlistItems.sortOrder))
    .limit(1);

    await db.insert(playlistItems).values({
      playlistId: playlist.id,
      paperId: paper.id,
      sortOrder: (maxSort?.value ?? 0) + 1,
    });
    await db.insert(analyticsEvents).values({
      actorUserId: currentUser.id,
      entityType: "playlist",
      entityId: playlist.id,
      eventType: "playlist_add",
    });
  }

  revalidatePath("/playlists");
  revalidatePath(`/papers/${paperSlug}`);
}

export async function updatePlaylistAction(formData: FormData) {
  const currentUser = await requireSessionUser();
  const playlistId = String(formData.get("playlistId") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim() || null;
  const visibility = String(formData.get("visibility") ?? "private") === "public" ? "public" : "private";

  if (!playlistId || !title) {
    return;
  }

  await db
    .update(playlists)
    .set({
      title,
      description,
      visibility,
      updatedAt: new Date(),
    })
    .where(and(eq(playlists.id, playlistId), eq(playlists.userId, currentUser.id)));

  revalidatePath("/playlists");
}

export async function removePlaylistItemAction(formData: FormData) {
  const currentUser = await requireSessionUser();
  const playlistItemId = String(formData.get("playlistItemId") ?? "");
  const playlistSlug = String(formData.get("playlistSlug") ?? "");

  const [item] = await db
    .select({ id: playlistItems.id, playlistId: playlistItems.playlistId })
    .from(playlistItems)
    .innerJoin(playlists, eq(playlistItems.playlistId, playlists.id))
    .where(and(eq(playlistItems.id, playlistItemId), eq(playlists.userId, currentUser.id)))
    .limit(1);

  if (!item) {
    return;
  }

  await db.delete(playlistItems).where(eq(playlistItems.id, item.id));
  revalidatePath("/playlists");
  if (playlistSlug) {
    revalidatePath(`/playlists/${playlistSlug}`);
  }
}

export async function deletePlaylistAction(formData: FormData) {
  const currentUser = await requireSessionUser();
  const playlistId = String(formData.get("playlistId") ?? "");

  await db.delete(playlists).where(and(eq(playlists.id, playlistId), eq(playlists.userId, currentUser.id)));
  revalidatePath("/playlists");
  redirect("/playlists");
}
