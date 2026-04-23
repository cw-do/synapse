import { NextResponse } from "next/server";
import { getSqlClient } from "@/lib/db/client";
import { getEnv } from "@/lib/env";

export async function GET() {
  try {
    const sql = getSqlClient();
    await sql`select 1`;

    const env = getEnv();

    return NextResponse.json({
      ok: true,
      database: "ready",
      storage: {
        endpoint: env.STORAGE_ENDPOINT,
        papersBucket: env.STORAGE_BUCKET_PAPERS,
        assetsBucket: env.STORAGE_BUCKET_ASSETS,
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        message: error instanceof Error ? error.message : "Unknown healthcheck failure",
      },
      { status: 500 },
    );
  }
}
