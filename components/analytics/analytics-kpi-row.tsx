import { StatCard } from "@/components/ui/stat-card";
import type { AnalyticsMetricSet } from "@/lib/data/types";

type AnalyticsKpiRowProps = {
  summary?: AnalyticsMetricSet;
};

export function AnalyticsKpiRow({ summary }: AnalyticsKpiRowProps) {
  const stats = [
    ["Views", summary ? summary.views.toLocaleString() : "0"],
    ["Watch time", `${summary ? summary.watchTimeHours.toLocaleString() : "0"} h`],
    ["Read-through rate", `${summary?.readThroughRate ?? 0}%`],
    ["Discussion", `${summary?.discussionActivity ?? 0}`],
    ["Endorsements", `${summary?.endorsements ?? 0}`],
    ["Citations tracked", `${summary?.citationsTracked ?? 0}`],
    ["Follower growth", `+${summary?.followerGrowth ?? 0}%`],
  ];

  return (
    <section className="grid gap-4 md:grid-cols-3 xl:grid-cols-7">
      {stats.map(([label, value]) => (
        <StatCard key={label} label={label} value={value} />
      ))}
    </section>
  );
}
