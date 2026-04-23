import { Chip } from "@/components/ui/chip";
import { ListRow } from "@/components/ui/list-row";
import { PanelHeader, SurfacePanel } from "@/components/ui/surface-panel";
import type { AnalyticsMetricSet, LabDetailSeed } from "@/lib/data/types";

type LabProfileSidebarProps = {
  detail?: LabDetailSeed;
  metrics?: AnalyticsMetricSet;
};

export function LabProfileSidebar({ detail, metrics }: LabProfileSidebarProps) {
  return (
    <aside className="space-y-5">
      <SurfacePanel>
        <PanelHeader title="Collaborators" />
        <div className="mt-4 space-y-3">
          {(detail?.collaborators ?? []).map((item) => (
            <ListRow key={item} title={item} />
          ))}
        </div>
      </SurfacePanel>

      <SurfacePanel>
        <PanelHeader title="Funding Snapshot" />
        <div className="mt-4 space-y-3">
          {(detail?.fundingSnapshot ?? []).map((item) => (
            <ListRow key={item} title={item} />
          ))}
        </div>
      </SurfacePanel>

      <SurfacePanel>
        <PanelHeader title="Research Themes" />
        <div className="mt-4 flex flex-wrap gap-2">
          {(detail?.researchThemes ?? []).map((item) => (
            <Chip key={item}>{item}</Chip>
          ))}
        </div>
      </SurfacePanel>

      <SurfacePanel>
        <PanelHeader title="Open Roles" />
        <div className="mt-4 space-y-3">
          {(detail?.openRoles ?? []).map((item) => (
            <ListRow key={item} title={item} />
          ))}
        </div>
        <div className="mt-4 text-sm text-muted">
          30-day views: {metrics ? metrics.views.toLocaleString() : "n/a"}
        </div>
      </SurfacePanel>

      <SurfacePanel>
        <PanelHeader title="Upcoming Events" />
        <div className="mt-4 space-y-3">
          {(detail?.upcomingEvents ?? []).map((item) => (
            <ListRow key={item} title={item} />
          ))}
        </div>
      </SurfacePanel>
    </aside>
  );
}
