"use server";

import { GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { createRequire } from "node:module";
import slugify from "slugify";
import { db } from "@/lib/db/client";
import { getEnv } from "@/lib/env";
import { ensureAuthorProfileForUser } from "@/lib/auth/profile";
import { requireSessionUser } from "@/lib/auth/session";
import { getStorageClient } from "@/lib/storage/client";
import { labs, paperAssets, paperAuthors, paperDetails, papers, paperTags, uploadJobs } from "@/lib/db/schema";

async function ensurePdfRuntime() {
  const require = createRequire(import.meta.url);
  const globalWithPdf = globalThis as typeof globalThis & {
    DOMMatrix?: unknown;
    ImageData?: unknown;
    Path2D?: unknown;
    __synapsePdfConfigured?: boolean;
  };

  if (!globalWithPdf.DOMMatrix || !globalWithPdf.ImageData || !globalWithPdf.Path2D) {
    const canvasModule = require("@napi-rs/canvas") as {
      DOMMatrix: unknown;
      ImageData: unknown;
      Path2D: unknown;
    };

    globalWithPdf.DOMMatrix = globalWithPdf.DOMMatrix ?? canvasModule.DOMMatrix;
    globalWithPdf.ImageData = globalWithPdf.ImageData ?? canvasModule.ImageData;
    globalWithPdf.Path2D = globalWithPdf.Path2D ?? canvasModule.Path2D;
  }

  if (!globalWithPdf.__synapsePdfConfigured) {
    const { PDFParse } = require("pdf-parse") as {
      PDFParse: {
        setWorker(worker: string): string;
      };
    };
    const workerModule = require("pdf-parse/worker") as {
      getData(): string;
    };

    PDFParse.setWorker(workerModule.getData());
    globalWithPdf.__synapsePdfConfigured = true;
  }
}

function inferTags(text: string) {
  const lower = text.toLowerCase();
  const matches = new Set<string>();

  if (lower.includes("protein") || lower.includes("biology")) matches.add("Biology");
  if (lower.includes("material") || lower.includes("electrolyte")) matches.add("Materials");
  if (lower.includes("neural") || lower.includes("neuroscience")) matches.add("Neuroscience");
  if (lower.includes("model") || lower.includes("learning")) matches.add("AI/ML");
  if (lower.includes("genome") || lower.includes("cell")) matches.add("Genomics");
  if (!matches.size) matches.add("Research");

  return Array.from(matches).slice(0, 4);
}

function buildSummary(text: string) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) {
    return {
      summary: "Uploaded paper is processing. A plain-language summary will appear once extraction completes.",
      claims: ["Extraction is in progress."],
      limitations: ["The parser has not finished reading this PDF yet."],
      methods: [],
      figures: [],
    };
  }

  const sentences = clean.split(/(?<=[.!?])\s+/).filter(Boolean);
  const sectionLines = clean.split(/\n+/).map((line) => line.trim()).filter(Boolean);

  return {
    summary: sentences.slice(0, 3).join(" ").slice(0, 600),
    claims: sentences.slice(0, 3).map((sentence) => sentence.slice(0, 180)),
    limitations: [
      "This first-pass extraction is deterministic and may miss domain-specific structure.",
      "Manual review is still recommended before publishing broadly.",
    ],
    methods: sectionLines.filter((line) => /method|experiment|dataset|protocol/i.test(line)).slice(0, 4),
    figures: sectionLines.filter((line) => /figure|table|supplement/i.test(line)).slice(0, 4),
  };
}

function deriveAuthors(authorText: string | null | undefined, fallbackName: string) {
  if (!authorText) {
    return [fallbackName];
  }

  const parts = authorText
    .split(/,|;| and /i)
    .map((part) => part.trim())
    .filter(Boolean);

  return parts.length ? parts.slice(0, 6) : [fallbackName];
}

async function updateJob(jobId: string, step: "upload" | "extract_text" | "extract_metadata" | "generate_summary" | "generate_preview", status: "processing" | "complete" | "failed", errorMessage?: string | null) {
  await db
    .update(uploadJobs)
    .set({
      step,
      status,
      errorMessage: errorMessage ?? null,
      updatedAt: new Date(),
    })
    .where(eq(uploadJobs.id, jobId));
}

async function processPaper(params: {
  paperId: string;
  jobId: string;
  storageKey: string;
  fileSize: number;
  currentUser: Awaited<ReturnType<typeof requireSessionUser>>;
  labId: string | null;
}) {
  const env = getEnv();
  const profile = await ensureAuthorProfileForUser(params.currentUser.id);
  const object = await getStorageClient().send(
    new GetObjectCommand({
      Bucket: env.STORAGE_BUCKET_PAPERS,
      Key: params.storageKey,
    }),
  );

  const bytes = await object.Body?.transformToByteArray();
  if (!bytes) {
    throw new Error("Stored PDF could not be read back from object storage.");
  }

  const buffer = Buffer.from(bytes);

  await updateJob(params.jobId, "extract_text", "processing");
  await ensurePdfRuntime();
  const require = createRequire(import.meta.url);
  const { PDFParse } = require("pdf-parse") as {
    PDFParse: new (params: { data: Buffer }) => {
      getText(): Promise<{ text: string }>;
      getInfo(): Promise<{
        info?: {
          Title?: string | null;
          Author?: string | null;
        } | null;
      }>;
      destroy(): Promise<void>;
    };
  };
  const parser = new PDFParse({ data: buffer });
  const textResult = await parser.getText();

  await updateJob(params.jobId, "extract_metadata", "processing");
  const infoResult = await parser.getInfo();
  await parser.destroy();

  const extractedText = textResult.text.slice(0, 24000);
  const title =
    infoResult.info?.Title && infoResult.info.Title !== "untitled"
      ? infoResult.info.Title
      : extractedText.split("\n").map((line) => line.trim()).find(Boolean) ?? "Uploaded paper";
  const authors = deriveAuthors(infoResult.info?.Author, params.currentUser.displayName);
  const { summary, claims, limitations, methods, figures } = buildSummary(extractedText);
  const tags = inferTags(extractedText);

  await updateJob(params.jobId, "generate_summary", "processing");

  await db
    .update(papers)
    .set({
      title,
      abstractPlain: extractedText.slice(0, 1400),
      summaryShort: summary,
      institution: params.currentUser.institutionName,
      thumbnailUrl: "/ui_concept/4.png",
      previewDurationSec: 30,
      status: "published",
      publishedAt: new Date(),
      updatedAt: new Date(),
      labId: params.labId,
    })
    .where(eq(papers.id, params.paperId));

  await db.delete(paperAuthors).where(eq(paperAuthors.paperId, params.paperId));
  await db.insert(paperAuthors).values(
    authors.map((author, index) => ({
      paperId: params.paperId,
      authorProfileId: index === 0 ? profile.id : null,
      displayName: author,
      affiliation: params.currentUser.institutionName,
      sortOrder: index,
    })),
  );

  await db.delete(paperTags).where(eq(paperTags.paperId, params.paperId));
  await db.insert(paperTags).values(tags.map((tag) => ({ paperId: params.paperId, tag })));

  const [existingDetail] = await db.select({ id: paperDetails.id }).from(paperDetails).where(eq(paperDetails.paperId, params.paperId)).limit(1);
  if (existingDetail) {
    await db
      .update(paperDetails)
      .set({
        plainLanguageSummary: summary,
        keyClaims: claims,
        limitations,
        figures,
        methods,
        reviews: [],
        generatedAt: new Date(),
      })
      .where(eq(paperDetails.id, existingDetail.id));
  } else {
    await db.insert(paperDetails).values({
      paperId: params.paperId,
      plainLanguageSummary: summary,
      keyClaims: claims,
      limitations,
      figures,
      methods,
      reviews: [],
      generatedAt: new Date(),
    });
  }

  const [existingAsset] = await db
    .select({ id: paperAssets.id })
    .from(paperAssets)
    .where(eq(paperAssets.paperId, params.paperId))
    .limit(1);
  if (!existingAsset) {
    await db.insert(paperAssets).values({
      paperId: params.paperId,
      assetType: "pdf",
      storageKey: params.storageKey,
      mimeType: "application/pdf",
      fileSizeBytes: params.fileSize,
    });
  }

  await updateJob(params.jobId, "generate_preview", "complete");
}

export async function uploadPaperAction(formData: FormData) {
  const currentUser = await requireSessionUser();
  const file = formData.get("file");
  const labSlug = String(formData.get("labSlug") ?? "").trim();

  if (!(file instanceof File)) {
    redirect("/upload?error=file");
  }

  if (!file.name.toLowerCase().endsWith(".pdf")) {
    redirect("/upload?error=type");
  }

  if (file.size > 20 * 1024 * 1024) {
    redirect("/upload?error=size");
  }

  const profile = await ensureAuthorProfileForUser(currentUser.id);
  const [lab] = labSlug ? await db.select({ id: labs.id }).from(labs).where(eq(labs.slug, labSlug)).limit(1) : [];

  const buffer = Buffer.from(await file.arrayBuffer());
  const slugBase = slugify(file.name.replace(/\.pdf$/i, ""), { lower: true, strict: true }) || "uploaded-paper";
  const slug = `${slugBase}-${Date.now().toString().slice(-5)}`;
  const storageKey = `papers/${slug}.pdf`;
  const env = getEnv();

  const [createdPaper] = await db
    .insert(papers)
    .values({
      slug,
      ownerUserId: currentUser.id,
      primaryAuthorProfileId: profile.id,
      labId: lab?.id ?? null,
      title: file.name.replace(/\.pdf$/i, ""),
      sourceType: "uploaded",
      sourceLabel: "Uploaded by author",
      status: "processing",
      visibility: "public",
      readUrl: `/papers/${slug}`,
      verifiedDiscussion: false,
    })
    .returning({ id: papers.id });

  const [job] = await db
    .insert(uploadJobs)
    .values({
      paperId: createdPaper.id,
      uploadedByUserId: currentUser.id,
      status: "processing",
      step: "upload",
    })
    .returning({ id: uploadJobs.id });

  try {
    await getStorageClient().send(
      new PutObjectCommand({
        Bucket: env.STORAGE_BUCKET_PAPERS,
        Key: storageKey,
        Body: buffer,
        ContentType: "application/pdf",
      }),
    );

    await processPaper({
      paperId: createdPaper.id,
      jobId: job.id,
      storageKey,
      fileSize: file.size,
      currentUser,
      labId: lab?.id ?? null,
    });
  } catch (error) {
    await db
      .update(papers)
      .set({
        status: "failed",
        updatedAt: new Date(),
      })
      .where(eq(papers.id, createdPaper.id));

    await updateJob(job.id, "generate_preview", "failed", error instanceof Error ? error.message : "Upload processing failed");
    redirect("/upload?error=processing");
  }

  revalidatePath("/discover");
  revalidatePath("/upload");
  revalidatePath("/analytics");
  redirect(`/papers/${slug}`);
}

export async function retryUploadAction(formData: FormData) {
  const currentUser = await requireSessionUser();
  const paperSlug = String(formData.get("paperSlug") ?? "");

  const [paper] = await db
    .select()
    .from(papers)
    .where(eq(papers.slug, paperSlug))
    .limit(1);

  if (!paper || paper.ownerUserId !== currentUser.id) {
    redirect("/upload?error=retry");
  }

  const [asset] = await db
    .select()
    .from(paperAssets)
    .where(eq(paperAssets.paperId, paper.id))
    .limit(1);

  const [job] = await db
    .select()
    .from(uploadJobs)
    .where(eq(uploadJobs.paperId, paper.id))
    .orderBy(desc(uploadJobs.createdAt))
    .limit(1);

  if (!asset || !job) {
    redirect("/upload?error=retry");
  }

  try {
    await db
      .update(papers)
      .set({
        status: "processing",
        updatedAt: new Date(),
      })
      .where(eq(papers.id, paper.id));
    await updateJob(job.id, "extract_text", "processing");

    await processPaper({
      paperId: paper.id,
      jobId: job.id,
      storageKey: asset.storageKey,
      fileSize: asset.fileSizeBytes,
      currentUser,
      labId: paper.labId,
    });
  } catch (error) {
    await db
      .update(papers)
      .set({
        status: "failed",
        updatedAt: new Date(),
      })
      .where(eq(papers.id, paper.id));
    await updateJob(job.id, "generate_preview", "failed", error instanceof Error ? error.message : "Retry failed");
    redirect("/upload?error=retry");
  }

  revalidatePath("/upload");
  revalidatePath(`/papers/${paperSlug}`);
  redirect(`/papers/${paperSlug}`);
}
