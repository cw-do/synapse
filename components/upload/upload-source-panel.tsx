import { SurfacePanel, PanelHeader } from "@/components/ui/surface-panel";
import type { Paper } from "@/lib/data/types";

type UploadSourcePanelProps = {
  paper?: Paper;
};

export function UploadSourcePanel({ paper }: UploadSourcePanelProps) {
  return (
    <SurfacePanel>
      <PanelHeader
        title="Upload Card"
        description="Visual-only upload state for the demo flow. No real ingestion or parsing happens in v1."
      />
      <div className="mt-5 rounded-[24px] border border-dashed border-border-strong bg-surface-muted p-6">
        <div className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">PDF Staged</div>
        <div className="mt-3 text-xl font-semibold tracking-tight">{paper?.title}</div>
        <div className="mt-2 text-sm text-muted">
          Metadata extracted · file verified for demo flow · author-confirmed state
        </div>
      </div>
    </SurfacePanel>
  );
}
