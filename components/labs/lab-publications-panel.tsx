import { ListRow } from "@/components/ui/list-row";
import { SurfacePanel } from "@/components/ui/surface-panel";
import { TabRow } from "@/components/ui/tab-row";
import type { Paper } from "@/lib/data/types";

type LabPublicationsPanelProps = {
  papers: Paper[];
};

export function LabPublicationsPanel({ papers }: LabPublicationsPanelProps) {
  return (
    <SurfacePanel>
      <TabRow items={["Publications", "Members", "Datasets", "Projects", "Media", "Activity"]} activeIndex={0} />
      <div className="mt-6 space-y-4">
        {papers.map((paper) => (
          <ListRow
            key={paper.id}
            href={`/papers/${paper.id}`}
            title={paper.title}
            meta={`${paper.sourceLabel} · ${paper.createdAtLabel}`}
            description={paper.summaryShort}
          />
        ))}
      </div>
    </SurfacePanel>
  );
}
