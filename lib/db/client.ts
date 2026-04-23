import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { getEnv } from "@/lib/env";
import * as schema from "@/lib/db/schema";

const globalForDb = globalThis as typeof globalThis & {
  synapseSql?: ReturnType<typeof postgres>;
};

export function getSqlClient() {
  if (!globalForDb.synapseSql) {
    globalForDb.synapseSql = postgres(getEnv().DATABASE_URL, {
      max: 5,
      prepare: false,
    });
  }

  return globalForDb.synapseSql;
}

export const db = drizzle(getSqlClient(), { schema });
