import { PanelHeader, SurfacePanel } from "@/components/ui/surface-panel";
import { UploadShortPreview } from "@/components/upload/upload-short-preview";
import { UploadSidebar } from "@/components/upload/upload-sidebar";
import { UploadSourcePanel } from "@/components/upload/upload-source-panel";
import { UploadStepper } from "@/components/upload/upload-stepper";
import { getModelConfig } from "@/lib/model-config";
import { getPaperById, getShortByPaperId, getUploadStudioSeed } from "@/lib/data/selectors";

export default function UploadPage() {
  const uploadSeed = getUploadStudioSeed();
  const paper = getPaperById("paper-alphafold-3");
  const short = getShortByPaperId("paper-alphafold-3");
  const modelConfig = getModelConfig();

  return (
    <section className="space-y-6">
      <div className="surface-card rounded-[32px] p-8 lg:p-10">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-accent">Upload Studio</p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight">Upload and Publish Workflow</h1>
        <p className="mt-4 max-w-3xl text-base leading-7 text-muted">
          A five-step studio for staged uploads, metadata review, AI-summary approval, short
          generation, and publish readiness. All actions remain simulated for the demo.
        </p>
        <div className="mt-6">
          <UploadStepper steps={uploadSeed.steps} activeIndex={2} />
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.45fr)_360px]">
        <div className="space-y-6">
          <UploadSourcePanel paper={paper} />

          <section className="grid gap-6 lg:grid-cols-2">
            <SurfacePanel>
              <PanelHeader title="Extracted Details" />
              <div className="mt-4 space-y-3 text-sm text-muted">
                <div>Authors: {(paper?.authors ?? []).join(", ")}</div>
                <div>Institution: {paper?.institution}</div>
                <div>Tags: {(paper?.tags ?? []).join(", ")}</div>
                <div>Source type: {paper?.sourceType}</div>
              </div>
            </SurfacePanel>

            <SurfacePanel>
              <PanelHeader title="Review AI Summary" />
              <p className="mt-4 text-sm leading-7 text-muted">{paper?.summaryShort}</p>
            </SurfacePanel>
          </section>

          <section className="grid gap-6 lg:grid-cols-2">
            <SurfacePanel>
              <PanelHeader title="Claims" />
              <ul className="mt-4 space-y-3">
                {uploadSeed.extractedClaims.map((claim) => (
                  <li key={claim} className="rounded-2xl border border-border bg-surface-muted px-4 py-3 text-sm leading-7 text-muted">
                    {claim}
                  </li>
                ))}
              </ul>
            </SurfacePanel>

            <SurfacePanel>
              <PanelHeader title="Limitations" />
              <ul className="mt-4 space-y-3">
                {uploadSeed.extractedLimitations.map((item) => (
                  <li key={item} className="rounded-2xl border border-border bg-surface-muted px-4 py-3 text-sm leading-7 text-muted">
                    {item}
                  </li>
                ))}
              </ul>
            </SurfacePanel>
          </section>

          <UploadShortPreview
            short={short}
            textModel={modelConfig.models.defaultText}
            imageModel={modelConfig.models.imageGeneration}
          />
        </div>

        <UploadSidebar seed={uploadSeed} />
      </div>
    </section>
  );
}
