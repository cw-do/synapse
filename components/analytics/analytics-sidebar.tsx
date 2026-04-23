import { ListRow } from "@/components/ui/list-row";
import { PanelHeader, SurfacePanel } from "@/components/ui/surface-panel";
import type { AnalyticsSupportSeed } from "@/lib/data/types";

type AnalyticsSidebarProps = {
  support: AnalyticsSupportSeed;
};

export function AnalyticsSidebar({ support }: AnalyticsSidebarProps) {
  return (
    <aside className="space-y-5">
      <SurfacePanel>
        <PanelHeader title="Insights" />
        <div className="mt-4 space-y-3">
          {support.insights.map((item) => (
            <ListRow key={item} title={item} />
          ))}
        </div>
      </SurfacePanel>

      <SurfacePanel>
        <PanelHeader title="Recommendations" />
        <div className="mt-4 space-y-3">
          {support.recommendations.map((item) => (
            <ListRow key={item} title={item} />
          ))}
        </div>
      </SurfacePanel>

      <SurfacePanel>
        <PanelHeader title="Comparison vs Previous Period" />
        <p className="mt-4 text-sm leading-7 text-muted">{support.comparisonNote}</p>
      </SurfacePanel>
    </aside>
  );
}
