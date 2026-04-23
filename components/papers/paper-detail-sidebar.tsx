import { ListRow } from "@/components/ui/list-row";
import { StatCard } from "@/components/ui/stat-card";
import { PanelHeader, SurfacePanel } from "@/components/ui/surface-panel";
import type { Paper } from "@/lib/data/types";

type PaperDetailSidebarProps = {
  paper: Paper;
  relatedPapers: Paper[];
};

export function PaperDetailSidebar({ paper, relatedPapers }: PaperDetailSidebarProps) {
  return (
    <aside className="space-y-5">
      <SurfacePanel>
        <PanelHeader title="Impact Metrics" />
        <div className="mt-4 grid gap-3">
          <StatCard label="Comments" value={paper.comments.toString()} />
          <StatCard label="Tracked citations" value={paper.citationsTracked.toString()} />
          <StatCard label="Claims surfaced" value={paper.claimsCount.toString()} />
        </div>
      </SurfacePanel>

      <SurfacePanel>
        <PanelHeader title="Top Endorsers" />
        <div className="mt-4 space-y-3">
          {paper.authors.map((authorName, index) => (
            <ListRow key={authorName} title={authorName} meta={`Endorser rank #${index + 1}`} />
          ))}
        </div>
      </SurfacePanel>

      <SurfacePanel>
        <PanelHeader title="Related Papers" />
        <div className="mt-4 space-y-3">
          {relatedPapers.map((relatedPaper) => (
            <ListRow
              key={relatedPaper.id}
              href={`/papers/${relatedPaper.id}`}
              title={relatedPaper.title}
              description={relatedPaper.summaryShort}
            />
          ))}
        </div>
      </SurfacePanel>
    </aside>
  );
}
