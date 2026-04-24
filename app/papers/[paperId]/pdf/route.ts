import { GetObjectCommand } from "@aws-sdk/client-s3";
import { NextResponse } from "next/server";
import { db } from "@/lib/db/client";
import { analyticsEvents } from "@/lib/db/schema";
import { getSessionUser } from "@/lib/auth/session";
import { getEnv } from "@/lib/env";
import { getPaperAssetForSlugDb } from "@/lib/db/queries";
import { getStorageClient } from "@/lib/storage/client";

type PaperPdfRouteProps = {
  params: Promise<{
    paperId: string;
  }>;
};

export async function GET(_request: Request, { params }: PaperPdfRouteProps) {
  const { paperId } = await params;
  const asset = await getPaperAssetForSlugDb(paperId);

  if (!asset) {
    return new NextResponse(null, {
      status: 307,
      headers: {
        location: `/papers/${paperId}`,
      },
    });
  }

  const env = getEnv();
  let object;
  try {
    object = await getStorageClient().send(
      new GetObjectCommand({
        Bucket: env.STORAGE_BUCKET_PAPERS,
        Key: asset.storageKey,
      }),
    );
  } catch {
    return new NextResponse(null, {
      status: 307,
      headers: {
        location: `/papers/${paperId}`,
      },
    });
  }

  const body = await object.Body?.transformToByteArray();
  if (!body) {
    return new NextResponse(null, {
      status: 307,
      headers: {
        location: `/papers/${paperId}`,
      },
    });
  }

  const currentUser = await getSessionUser();
  await db.insert(analyticsEvents).values({
    actorUserId: currentUser?.id ?? null,
    entityType: "paper",
    entityId: asset.paperId,
    eventType: "open_pdf",
  });

  return new NextResponse(Buffer.from(body), {
    headers: {
      "content-type": asset.mimeType,
      "content-disposition": `inline; filename="${asset.slug}.pdf"`,
    },
  });
}
