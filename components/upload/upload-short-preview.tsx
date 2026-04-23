import Image from "next/image";
import { ListRow } from "@/components/ui/list-row";
import { SurfacePanel, PanelHeader } from "@/components/ui/surface-panel";
import type { Short } from "@/lib/data/types";

type UploadShortPreviewProps = {
  short?: Short;
  textModel: string;
  imageModel: string;
};

export function UploadShortPreview({ short, textModel, imageModel }: UploadShortPreviewProps) {
  return (
    <SurfacePanel>
      <PanelHeader
        title="Generate Short"
        description="The short generation flow is simulated, but the controls and output state are shown as if the content were ready to review."
      />
      <div className="mt-5 grid gap-5 md:grid-cols-[220px_minmax(0,1fr)]">
        <div className="rounded-[24px] border border-border bg-linear-to-b from-accent-soft to-teal-soft p-4">
          <div className="overflow-hidden rounded-[20px] border border-white/80 bg-slate-950">
            <div className="relative h-[250px]">
              <Image
                src={short?.previewImageUrl ?? "/ui_concept/1.png"}
                alt={short?.title ?? "Short preview"}
                fill
                className="object-cover"
                sizes="220px"
              />
              <div className="absolute inset-0 bg-linear-to-t from-slate-950/85 via-slate-950/15 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                <div className="rounded-[18px] border border-white/15 bg-white/10 p-4 backdrop-blur-md">
                  <div className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-100/90">
                    {short?.status ?? "draft"}
                  </div>
                  <div className="mt-2 text-lg font-semibold">{short?.title}</div>
                  <div className="mt-3 text-xs text-slate-100/85">
                    {short?.durationSec ?? 0}s · style {short?.style ?? "default"}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-lg font-semibold tracking-tight">Script / style controls</h3>
          <p className="mt-3 text-sm leading-7 text-muted">{short?.scriptText}</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <ListRow title="Default text model" description={textModel} />
            <ListRow title="Image model" description={imageModel} />
          </div>
        </div>
      </div>
    </SurfacePanel>
  );
}
