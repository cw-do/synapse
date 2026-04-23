import { S3Client } from "@aws-sdk/client-s3";
import { getEnv } from "@/lib/env";

const globalForStorage = globalThis as typeof globalThis & {
  synapseS3?: S3Client;
};

export function getStorageClient() {
  if (!globalForStorage.synapseS3) {
    const env = getEnv();

    globalForStorage.synapseS3 = new S3Client({
      region: env.STORAGE_REGION,
      endpoint: env.STORAGE_ENDPOINT,
      forcePathStyle: env.STORAGE_FORCE_PATH_STYLE,
      credentials: {
        accessKeyId: env.STORAGE_ACCESS_KEY_ID,
        secretAccessKey: env.STORAGE_SECRET_ACCESS_KEY,
      },
    });
  }

  return globalForStorage.synapseS3;
}
