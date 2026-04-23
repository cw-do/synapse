import { UploadShortPreview } from "@/components/upload/upload-short-preview";
import { UploadSidebar } from "@/components/upload/upload-sidebar";
import { UploadSourcePanel } from "@/components/upload/upload-source-panel";
import { UploadStepper } from "@/components/upload/upload-stepper";
import { PanelHeader, SurfacePanel } from "@/components/ui/surface-panel";
import { getModelConfig } from "@/lib/model-config";
import { getPaperById, getShortByPaperId, getUploadStudioSeed } from "@/lib/data/selectors";

export default function UploadPage() {
  const uploadSeed = getUploadStudioSeed();
  const paper = getPaperById("paper-alphafold-3");
  const short = getShortByPaperId("paper-alphafold-3");
  const modelConfig = getModelConfig();

  return (
    <section className="page-stack">
      <div className="surface-card rounded-[32px] p-8 lg:p-10">
        <div className="flex flex-col gap-6 xl:flex-row xl:items-start xl:justify-between">
          <div className="max-w-4xl">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-accent">Upload Studio</p>
            <h1 className="mt-4 text-4xl font-semibold tracking-tight">Turn your research into a feed-ready paper and short</h1>
            <p className="mt-4 text-base leading-7 text-muted">
              Upload a paper, review extracted metadata, shape the summary, and configure a short that feels native to a science-first creator platform.
            </p>
          </div>
          <div className="rounded-full border border-teal/25 bg-teal-soft px-4 py-2 text-sm font-semibold text-teal">
            Autosaved
          </div>
        </div>

        <div className="mt-8">
          <UploadStepper steps={uploadSeed.steps} activeIndex={3} />
        </div>
      </div>

      <div className="grid gap-6 2xl:grid-cols-[minmax(0,1.65fr)_340px]">
        <div className="space-y-6">
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1.25fr)]">
            <div className="space-y-6">
              <UploadSourcePanel paper={paper} />

              <SurfacePanel>
                <PanelHeader title="Extracted details" description="Confirm what the system pulled from the uploaded manuscript before generation." />
                <div className="mt-5 space-y-4">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Title</div>
                    <div className="mt-2 text-base font-semibold text-foreground">{paper?.title}</div>
                  </div>
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Authors</div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {(paper?.authors ?? []).map((author) => (
                        <span key={author} className="rounded-full border border-border bg-surface-muted px-3 py-1.5 text-sm text-muted">
                          {author}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Source</div>
                      <div className="mt-2 text-sm text-foreground">{paper?.sourceLabel}</div>
                    </div>
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">DOI</div>
                      <div className="mt-2 text-sm text-foreground">{paper?.doi}</div>
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Tags</div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {(paper?.tags ?? []).map((tag) => (
                        <span key={tag} className="rounded-full border border-border bg-surface-muted px-3 py-1.5 text-sm text-muted">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </SurfacePanel>
            </div>

            <div className="space-y-6">
              <SurfacePanel>
                <PanelHeader
                  title="AI-generated summary"
                  description="Review the plain-language explanation before the paper page and short are generated."
                />
                <div className="mt-5 rounded-[22px] border border-border bg-surface-muted p-5 text-sm leading-7 text-muted">
                  {paper?.summaryShort}
                </div>
              </SurfacePanel>

              <section className="grid gap-6 lg:grid-cols-2">
                <SurfacePanel>
                  <PanelHeader title="Key claims" />
                  <ul className="mt-4 space-y-3">
                    {uploadSeed.extractedClaims.map((claim) => (
                      <li key={claim} className="rounded-[18px] border border-border bg-surface-muted px-4 py-3 text-sm leading-7 text-muted">
                        {claim}
                      </li>
                    ))}
                  </ul>
                </SurfacePanel>

                <SurfacePanel>
                  <PanelHeader title="Limitations" />
                  <ul className="mt-4 space-y-3">
                    {uploadSeed.extractedLimitations.map((item) => (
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
            short={short}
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
