import Image from "next/image";
import { StatCard } from "@/components/ui/stat-card";
import { SurfacePanel } from "@/components/ui/surface-panel";
import type { Paper, PaperDetailSeed, Short } from "@/lib/data/types";

type PaperPreviewPanelProps = {
  paper: Paper;
  short?: Short;
  detail?: PaperDetailSeed;
};

export function PaperPreviewPanel({ paper, short, detail }: PaperPreviewPanelProps) {
  return (
    <SurfacePanel>
      <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        <div className="rounded-[28px] border border-border bg-linear-to-b from-accent-soft via-[#eef8fb] to-teal-soft p-4">
          <div className="overflow-hidden rounded-[22px] border border-white/80 bg-slate-950 shadow-lg shadow-cyan-950/10">
            <div className="relative h-[320px]">
              <Image
                src={short?.previewImageUrl ?? paper.thumbnailUrl}
                alt={short?.title ?? paper.title}
                fill
                className="object-cover"
                sizes="280px"
                priority={paper.id === "paper-alphafold-3"}
              />
              <div className="absolute inset-0 bg-linear-to-t from-slate-950/90 via-slate-950/20 to-transparent" />
              <div className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">
                Preview Player
              </div>
              <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                <div className="rounded-[20px] border border-white/15 bg-white/10 p-4 backdrop-blur-md">
                  <div className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-100/90">
                    {short?.status ?? "draft"}
                  </div>
                  <h2 className="mt-2 text-xl font-semibold leading-7">
                    {short?.title ?? "Research short preview"}
                  </h2>
                  <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-100/85">
                    <span>{paper.previewDurationSec}s preview</span>
                    <span>{short ? short.watchCount.toLocaleString() : "0"} watches</span>
                    <span>{short ? short.readClickCount.toLocaleString() : "0"} read clicks</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-accent">Plain-Language Summary</p>
            <p className="mt-3 text-base leading-7 text-muted">
              {detail?.plainSummary ?? paper.abstractPlain}
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <StatCard label="Views" value={paper.views.toLocaleString()} />
            <StatCard label="Endorsements" value={paper.endorsements.toString()} />
            <StatCard label="Comments" value={paper.comments.toString()} />
          </div>
        </div>
      </div>
    </SurfacePanel>
  );
}
