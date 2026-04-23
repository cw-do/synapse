import { Chip } from "@/components/ui/chip";
import { ListRow } from "@/components/ui/list-row";
import { StatCard } from "@/components/ui/stat-card";
import { PanelHeader, SurfacePanel } from "@/components/ui/surface-panel";
import type { AnalyticsMetricSet, AuthorProfile } from "@/lib/data/types";

type AuthorProfileSidebarProps = {
  author: AuthorProfile;
  metrics?: AnalyticsMetricSet;
};

export function AuthorProfileSidebar({ author, metrics }: AuthorProfileSidebarProps) {
  return (
    <aside className="space-y-5">
      <SurfacePanel>
        <PanelHeader title="Overview Metrics" />
        <div className="mt-4 space-y-3">
          <StatCard label="Total views" value={author.totalViews.toLocaleString()} />
          <StatCard label="Follower growth" value={metrics ? `+${metrics.followerGrowth}%` : "n/a"} />
        </div>
      </SurfacePanel>

      <SurfacePanel>
        <PanelHeader title="Reputation Breakdown" />
        <div className="mt-4 space-y-3">
          <ListRow title="Peer endorsement" meta={`${author.endorsementCount.toLocaleString()} endorsements`} />
          <ListRow title="Discussion quality" meta={`${metrics?.discussionActivity ?? 0} recent thread actions`} />
          <ListRow title="Citation signal" meta={`${author.citationCount.toLocaleString()} tracked citations`} />
        </div>
      </SurfacePanel>

      <SurfacePanel>
        <PanelHeader title="Top Topics" />
        <div className="mt-4 flex flex-wrap gap-2">
          {author.topics.map((topic) => (
            <Chip key={topic}>{topic}</Chip>
          ))}
        </div>
      </SurfacePanel>

      <SurfacePanel>
        <PanelHeader title="Recent Followers" />
        <div className="mt-4 space-y-3">
          {["Civic Climate Lab", "Harbor Signal Institute", "Atlas Wet Lab"].map((item) => (
            <ListRow key={item} title={item} />
          ))}
        </div>
      </SurfacePanel>
    </aside>
  );
}
