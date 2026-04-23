import { StatCard } from "@/components/ui/stat-card";
import type { Lab } from "@/lib/data/types";

type LabMetricsStripProps = {
  lab: Lab;
};

export function LabMetricsStrip({ lab }: LabMetricsStripProps) {
  return (
    <section className="grid gap-4 md:grid-cols-5">
      <StatCard label="Followers" value={lab.followerCount.toLocaleString()} />
      <StatCard label="Papers" value={lab.paperCount.toString()} />
      <StatCard label="Datasets" value={lab.datasetCount.toString()} />
      <StatCard label="Endorsements" value={lab.endorsementCount.toLocaleString()} />
      <StatCard label="Collaborations" value={lab.collaborationCount.toString()} />
    </section>
  );
}
