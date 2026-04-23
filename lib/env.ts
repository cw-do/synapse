import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  APP_URL: z.url().default("http://localhost"),
  DATABASE_URL: z.string().min(1).default("postgres://synapse:synapse@postgres:5432/synapse"),
  STORAGE_ENDPOINT: z.url().default("http://minio:9000"),
  STORAGE_REGION: z.string().min(1).default("us-east-1"),
  STORAGE_BUCKET_PAPERS: z.string().min(1).default("synapse-papers"),
  STORAGE_BUCKET_ASSETS: z.string().min(1).default("synapse-assets"),
  STORAGE_ACCESS_KEY_ID: z.string().min(1).default("synapseminio"),
  STORAGE_SECRET_ACCESS_KEY: z.string().min(1).default("synapseminiosecret"),
  STORAGE_FORCE_PATH_STYLE: z
    .string()
    .default("true")
    .transform((value) => value === "true"),
  OPENROUTER_API_KEY: z.string().optional(),
});

export type AppEnv = z.infer<typeof envSchema>;

let cachedEnv: AppEnv | null = null;

export function getEnv(): AppEnv {
  if (cachedEnv) {
    return cachedEnv;
  }

  cachedEnv = envSchema.parse({
    NODE_ENV: process.env.NODE_ENV,
    APP_URL: process.env.APP_URL,
    DATABASE_URL: process.env.DATABASE_URL,
    STORAGE_ENDPOINT: process.env.STORAGE_ENDPOINT,
    STORAGE_REGION: process.env.STORAGE_REGION,
    STORAGE_BUCKET_PAPERS: process.env.STORAGE_BUCKET_PAPERS,
    STORAGE_BUCKET_ASSETS: process.env.STORAGE_BUCKET_ASSETS,
    STORAGE_ACCESS_KEY_ID: process.env.STORAGE_ACCESS_KEY_ID,
    STORAGE_SECRET_ACCESS_KEY: process.env.STORAGE_SECRET_ACCESS_KEY,
    STORAGE_FORCE_PATH_STYLE: process.env.STORAGE_FORCE_PATH_STYLE,
    OPENROUTER_API_KEY: process.env.OPENROUTER_API_KEY,
  });

  return cachedEnv;
}
