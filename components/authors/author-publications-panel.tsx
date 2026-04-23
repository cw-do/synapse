import { Chip } from "@/components/ui/chip";
import { ListRow } from "@/components/ui/list-row";
import { SurfacePanel } from "@/components/ui/surface-panel";
import { TabRow } from "@/components/ui/tab-row";
import type { Paper } from "@/lib/data/types";

type AuthorPublicationsPanelProps = {
  papers: Paper[];
};

export function AuthorPublicationsPanel({ papers }: AuthorPublicationsPanelProps) {
  return (
    <SurfacePanel>
      <TabRow items={["Publications", "Reviews", "Replications", "Media", "Activity"]} activeIndex={0} />
      <div className="mt-6 space-y-4">
        {papers.map((paper) => (
          <ListRow
            key={paper.id}
            href={`/papers/${paper.id}`}
            title={paper.title}
            meta={`${paper.sourceLabel} · ${paper.createdAtLabel}`}
            description={paper.summaryShort}
            badges={
              <>
                {paper.tags.map((tag) => (
                  <Chip key={tag} size="sm">
                    {tag}
                  </Chip>
                ))}
              </>
            }
          />
        ))}
      </div>
    </SurfacePanel>
  );
}
