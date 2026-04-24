import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { analyticsEvents, papers } from "@/lib/db/schema";
import { getSessionUser } from "@/lib/auth/session";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { entityType?: "paper"; entityId?: string } | null;

  if (!body?.entityId || body.entityType !== "paper") {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const [paper] = await db
    .select({ id: papers.id })
    .from(papers)
    .where(eq(papers.slug, body.entityId))
    .limit(1);

  if (!paper) {
    return NextResponse.json({ ok: false }, { status: 404 });
  }

  const currentUser = await getSessionUser();
  await db.insert(analyticsEvents).values({
    actorUserId: currentUser?.id ?? null,
    entityType: body.entityType,
    entityId: paper.id,
    eventType: "view",
  });

  return NextResponse.json({ ok: true });
}
