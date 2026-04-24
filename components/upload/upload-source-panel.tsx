import { PanelHeader, SurfacePanel } from "@/components/ui/surface-panel";
import type { Paper } from "@/lib/data/types";

type UploadSourcePanelProps = {
  paper?: Paper;
};

export function UploadSourcePanel({ paper }: UploadSourcePanelProps) {
  return (
    <SurfacePanel>
      <PanelHeader
        title="Upload your manuscript"
        description="Stage a PDF, import an identifier, and confirm the source record before summary and short generation."
      />
      <div className="mt-5 space-y-5">
        <div className="rounded-[26px] border border-dashed border-border-strong bg-linear-to-br from-accent-soft/70 to-white p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
                {paper ? "PDF Staged" : "No PDF Loaded"}
              </div>
              <div className="mt-3 text-xl font-semibold tracking-tight">
                {paper ? paper.title : "Choose a PDF above to start a real upload job."}
              </div>
              <div className="mt-2 text-sm text-muted">
                {paper
                  ? "Latest uploaded manuscript is ready for extraction review."
                  : "No manuscript has been uploaded in this account yet."}
              </div>
            </div>
            <div className={`rounded-full px-3 py-1 text-xs font-semibold ${paper ? "border border-teal/30 bg-teal-soft text-teal" : "border border-border bg-white text-muted"}`}>
              {paper ? "Upload complete" : "Waiting for upload"}
            </div>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            className="rounded-[18px] border border-border bg-surface-muted px-4 py-3 text-left text-sm font-medium transition hover:border-accent hover:bg-white"
          >
            Import from DOI
          </button>
          <button
            type="button"
            className="rounded-[18px] border border-border bg-surface-muted px-4 py-3 text-left text-sm font-medium transition hover:border-accent hover:bg-white"
          >
            Import from arXiv
          </button>
        </div>
      </div>
    </SurfacePanel>
  );
}
