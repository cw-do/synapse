import { ChartFrame } from "@/components/ui/chart-frame";
import { ListRow } from "@/components/ui/list-row";
import { PanelHeader, SurfacePanel } from "@/components/ui/surface-panel";
import { SimpleTable } from "@/components/ui/simple-table";
import type { AnalyticsSupportSeed } from "@/lib/data/types";

type AnalyticsMainGridProps = {
  support: AnalyticsSupportSeed;
  chartValues?: number[];
  funnel?: Array<{
    label: string;
    value: string;
  }>;
};

export function AnalyticsMainGrid({ support, chartValues, funnel }: AnalyticsMainGridProps) {
  return (
    <div className="space-y-6">
      <section className="grid gap-6 lg:grid-cols-2">
        <ChartFrame
          title="Traffic Line Chart"
          description="Primary traffic movement across the selected period."
        >
          <div className="flex h-56 items-end gap-3 rounded-xl bg-linear-to-r from-accent-soft via-white to-teal-soft px-5 py-4">
            {(chartValues ?? [32, 48, 44, 62, 58, 74, 68, 83, 76, 92, 88, 100]).map((value, index) => (
              <div key={value + index} className="flex-1 rounded-t-full bg-accent/80" style={{ height: `${value}%` }} />
            ))}
          </div>
        </ChartFrame>

        <SurfacePanel>
          <PanelHeader title="Watch to Read Funnel" />
          <div className="mt-4 space-y-3">
            {(funnel ?? [
              { label: "Short views", value: "100%" },
              { label: "Full preview watches", value: "64%" },
              { label: "Paper opens", value: "38%" },
              { label: "Read-through completion", value: "22%" },
            ]).map(({ label, value }) => (
              <ListRow key={label} title={value} meta={label} />
            ))}
          </div>
        </SurfacePanel>
      </section>

      <SurfacePanel>
        <PanelHeader title="Top-Performing Content" />
        <div className="mt-4">
          <SimpleTable
            columns={[
              { key: "content", label: "Content" },
              { key: "metric", label: "Metric" },
              { key: "value", label: "Value" },
              { key: "status", label: "Status" },
            ]}
            rows={support.topContent.map((item, index) => ({
              id: item.label,
              cells: {
                content: <span className="font-medium text-foreground">{item.label}</span>,
                metric: item.metric,
                value: item.value,
                status: index === 0 ? "Leading" : "Tracked",
              },
            }))}
          />
        </div>
      </SurfacePanel>

      <section className="grid gap-6 lg:grid-cols-3">
        <SurfacePanel>
          <PanelHeader title="Audience by Field" />
          <div className="mt-4 space-y-3">
            {support.audienceByField.map((item) => (
              <ListRow
                key={item.label}
                title={item.label}
                aside={<span className="font-semibold text-foreground">{item.percentage}%</span>}
              />
            ))}
          </div>
        </SurfacePanel>

        <SurfacePanel>
          <PanelHeader title="Audience by Region" />
          <div className="mt-4 space-y-3">
            {support.audienceByRegion.map((item) => (
              <ListRow
                key={item.label}
                title={item.label}
                aside={<span className="font-semibold text-foreground">{item.percentage}%</span>}
              />
            ))}
          </div>
        </SurfacePanel>

        <SurfacePanel>
          <PanelHeader title="Traffic Source" />
          <div className="mt-4 space-y-3">
            {support.trafficSources.map((item) => (
              <ListRow
                key={item.label}
                title={item.label}
                aside={<span className="font-semibold text-foreground">{item.percentage}%</span>}
              />
            ))}
          </div>
        </SurfacePanel>
      </section>
    </div>
  );
}
