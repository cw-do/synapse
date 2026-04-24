"use server";

import { redirect } from "next/navigation";
import { eq, or } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { users } from "@/lib/db/schema";
import { ensureAuthorProfileForUser } from "@/lib/auth/profile";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { createSession, destroySession } from "@/lib/auth/session";

export async function signUpAction(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const username = String(formData.get("username") ?? "").trim().toLowerCase();
  const displayName = String(formData.get("displayName") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !username || !displayName || password.length < 8) {
    redirect("/sign-up?error=invalid");
  }

  const existingUser = await db
    .select({ id: users.id })
    .from(users)
    .where(or(eq(users.email, email), eq(users.username, username)))
    .limit(1);

  if (existingUser[0]) {
    redirect("/sign-up?error=exists");
  }

  const passwordHash = await hashPassword(password);
  const [createdUser] = await db
    .insert(users)
    .values({
      email,
      username,
      displayName,
      passwordHash,
      role: "researcher",
      status: "active",
    })
    .returning({ id: users.id });

  await ensureAuthorProfileForUser(createdUser.id);

  await createSession(createdUser.id);
  redirect("/settings");
}

export async function signInAction(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    redirect("/sign-in?error=invalid");
  }

  const [existingUser] = await db
    .select({
      id: users.id,
      passwordHash: users.passwordHash,
    })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (!existingUser?.passwordHash) {
    redirect("/sign-in?error=credentials");
  }

  const passwordMatches = await verifyPassword(password, existingUser.passwordHash);

  if (!passwordMatches) {
    redirect("/sign-in?error=credentials");
  }

  await ensureAuthorProfileForUser(existingUser.id);
  await createSession(existingUser.id);
  redirect("/settings");
}

export async function signOutAction() {
  await destroySession();
  redirect("/discover");
}
