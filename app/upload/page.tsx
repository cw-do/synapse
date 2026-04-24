import Link from "next/link";
import { retryUploadAction, uploadPaperAction } from "@/app/upload/actions";
import { UploadShortPreview } from "@/components/upload/upload-short-preview";
import { UploadSidebar } from "@/components/upload/upload-sidebar";
import { UploadSourcePanel } from "@/components/upload/upload-source-panel";
import { UploadStepper } from "@/components/upload/upload-stepper";
import { PanelHeader, SurfacePanel } from "@/components/ui/surface-panel";
import { getSessionUser } from "@/lib/auth/session";
import { getLatestPaperForUserDb, getLatestUploadJobForUserDb, getPaperDetailByIdDb, getShortByPaperIdDb, getUserLabsDb } from "@/lib/db/queries";
import { getModelConfig } from "@/lib/model-config";
import { getUploadStudioSeed } from "@/lib/data/selectors";

type UploadPageProps = {
  searchParams: Promise<{
    error?: string;
  }>;
};

export default async function UploadPage({ searchParams }: UploadPageProps) {
  const uploadSeed = getUploadStudioSeed();
  const modelConfig = getModelConfig();
  const currentUser = await getSessionUser();
  const latestPaper = currentUser ? await getLatestPaperForUserDb(currentUser.id) : undefined;
  const latestUploadJob = currentUser ? await getLatestUploadJobForUserDb(currentUser.id) : undefined;
  const userLabs = currentUser ? await getUserLabsDb(currentUser.id) : [];
  const currentPaper = latestPaper;
  const currentDetail = currentPaper ? await getPaperDetailByIdDb(currentPaper.id) : undefined;
  const currentShort = currentPaper ? await getShortByPaperIdDb(currentPaper.id) : undefined;
  const { error } = await searchParams;

  return (
    <section className="page-stack">
      <div className="surface-card rounded-[32px] p-8 lg:p-10">
        <div className="flex flex-col gap-6 xl:flex-row xl:items-start xl:justify-between">
          <div className="max-w-4xl">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-accent">Upload Studio</p>
            <h1 className="mt-4 text-4xl font-semibold tracking-tight">Turn your research into a feed-ready paper and short</h1>
            <p className="mt-4 text-base leading-7 text-muted">
              Upload a PDF, review extracted metadata, shape the summary, and configure a short that feels native to a science-first creator platform.
            </p>
          </div>
          <div className="rounded-full border border-teal/25 bg-teal-soft px-4 py-2 text-sm font-semibold text-teal">
            {currentUser ? "Account linked" : "Sign in required"}
          </div>
        </div>

        <div className="mt-8">
          <UploadStepper steps={uploadSeed.steps} activeIndex={0} />
        </div>
      </div>

      {!currentUser ? (
        <div className="surface-card rounded-[28px] p-6 text-sm text-muted">
          Sign in to upload a PDF and generate a real paper record. You can still review the studio layout below.
          {" "}
          <Link href="/sign-in" className="font-semibold text-accent">
            Go to sign in
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          <form action={uploadPaperAction} className="surface-card rounded-[28px] p-6">
            <PanelHeader title="Upload a real PDF" description="Files are validated on the server, stored in object storage, and converted into a paper record immediately." />
            {error ? (
              <div className="mt-4 rounded-[18px] border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                Upload error: {error}
              </div>
            ) : null}
            <div className="mt-5 flex flex-wrap items-center gap-4">
              <input
                type="file"
                name="file"
                accept="application/pdf,.pdf"
                className="rounded-[18px] border border-border bg-white px-4 py-3 text-sm"
                required
              />
              {userLabs.length ? (
                <select name="labSlug" className="rounded-[18px] border border-border bg-white px-4 py-3 text-sm text-muted">
                  <option value="">No lab association</option>
                  {userLabs.map((lab) => (
                    <option key={lab.id} value={lab.slug}>
                      {lab.name}
                    </option>
                  ))}
                </select>
              ) : null}
              <button type="submit" className="rounded-[22px] bg-accent px-5 py-3 text-sm font-semibold text-white">
                Upload PDF
              </button>
            </div>
          </form>

          {latestUploadJob ? (
            <div className="surface-card rounded-[28px] p-6">
              <PanelHeader title="Latest processing job" description="Track the latest upload status, the current processing step, and any retry need." />
              <div className="mt-5 grid gap-4 md:grid-cols-4">
                <div className="rounded-[18px] border border-border bg-surface-muted px-4 py-4 text-sm">
                  <div className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Paper</div>
                  <div className="mt-2 font-semibold text-foreground">{latestUploadJob.paperTitle}</div>
                </div>
                <div className="rounded-[18px] border border-border bg-surface-muted px-4 py-4 text-sm">
                  <div className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Status</div>
                  <div className="mt-2 font-semibold capitalize text-foreground">{latestUploadJob.status}</div>
                </div>
                <div className="rounded-[18px] border border-border bg-surface-muted px-4 py-4 text-sm">
                  <div className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Step</div>
                  <div className="mt-2 font-semibold text-foreground">{latestUploadJob.step.replaceAll("_", " ")}</div>
                </div>
                <div className="rounded-[18px] border border-border bg-surface-muted px-4 py-4 text-sm">
                  <div className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Updated</div>
                  <div className="mt-2 font-semibold text-foreground">{new Date(latestUploadJob.updatedAt).toLocaleString("en-US")}</div>
                </div>
              </div>
              {latestUploadJob.errorMessage ? (
                <div className="mt-4 rounded-[18px] border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                  {latestUploadJob.errorMessage}
                </div>
              ) : null}
              {latestUploadJob.status === "failed" ? (
                <form action={retryUploadAction} className="mt-4">
                  <input type="hidden" name="paperSlug" value={latestUploadJob.paperSlug} />
                  <button type="submit" className="rounded-[22px] border border-border bg-white px-5 py-3 text-sm font-semibold text-foreground">
                    Retry processing
                  </button>
                </form>
              ) : null}
            </div>
          ) : null}
        </div>
      )}

      <div className="grid gap-6 2xl:grid-cols-[minmax(0,1.65fr)_340px]">
        <div className="space-y-6">
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1.25fr)]">
            <div className="space-y-6">
              <UploadSourcePanel paper={currentPaper} />

              <SurfacePanel>
                <PanelHeader title="Extracted details" description="The latest uploaded paper becomes the working source for metadata and summary review." />
                <div className="mt-5 space-y-4">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Title</div>
                    <div className="mt-2 text-base font-semibold text-foreground">{currentPaper?.title ?? "No manuscript loaded yet"}</div>
                  </div>
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Authors</div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {(currentPaper?.authors ?? []).length ? (currentPaper?.authors ?? []).map((author) => (
                        <span key={author} className="rounded-full border border-border bg-surface-muted px-3 py-1.5 text-sm text-muted">
                          {author}
                        </span>
                      )) : <span className="text-sm text-muted">Authors will appear after upload and extraction.</span>}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Tags</div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {(currentPaper?.tags ?? []).length ? (currentPaper?.tags ?? []).map((tag) => (
                        <span key={tag} className="rounded-full border border-border bg-surface-muted px-3 py-1.5 text-sm text-muted">
                          {tag}
                        </span>
                      )) : <span className="text-sm text-muted">Detected topics will appear here once a PDF is processed.</span>}
                    </div>
                  </div>
                </div>
              </SurfacePanel>
            </div>

            <div className="space-y-6">
              <SurfacePanel>
                <PanelHeader title="Generated summary" description="First-pass extraction is deterministic today and becomes the initial paper-page narrative." />
                <div className="mt-5 rounded-[22px] border border-border bg-surface-muted p-5 text-sm leading-7 text-muted">
                  {currentPaper?.summaryShort ?? "Upload a manuscript to generate the first plain-language summary."}
                </div>
              </SurfacePanel>

              <section className="grid gap-6 lg:grid-cols-2">
                <SurfacePanel>
                  <PanelHeader title="Key claims" />
                  <ul className="mt-4 space-y-3">
                    {(currentDetail?.keyClaims ?? uploadSeed.extractedClaims).map((claim) => (
                      <li key={claim} className="rounded-[18px] border border-border bg-surface-muted px-4 py-3 text-sm leading-7 text-muted">
                        {claim}
                      </li>
                    ))}
                  </ul>
                </SurfacePanel>

                <SurfacePanel>
                  <PanelHeader title="Limitations" />
                  <ul className="mt-4 space-y-3">
                    {(currentDetail?.limitations ?? uploadSeed.extractedLimitations).map((item) => (
                      <li key={item} className="rounded-[18px] border border-border bg-surface-muted px-4 py-3 text-sm leading-7 text-muted">
                        {item}
                      </li>
                    ))}
                  </ul>
                </SurfacePanel>
              </section>
            </div>
          </div>

          <UploadShortPreview
            short={currentShort}
            textModel={modelConfig.models.defaultText}
            imageModel={modelConfig.models.imageGeneration}
            seed={uploadSeed}
          />
        </div>

        <UploadSidebar seed={uploadSeed} />
      </div>
    </section>
  );
}
