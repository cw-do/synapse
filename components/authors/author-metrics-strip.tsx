import { StatCard } from "@/components/ui/stat-card";
import type { AuthorProfile } from "@/lib/data/types";

type AuthorMetricsStripProps = {
  author: AuthorProfile;
};

export function AuthorMetricsStrip({ author }: AuthorMetricsStripProps) {
  return (
    <section className="grid gap-4 md:grid-cols-4">
      <StatCard label="Reputation" value={`${author.reputationScore}`} />
      <StatCard label="Followers" value={author.followerCount.toLocaleString()} />
      <StatCard label="Endorsements" value={author.endorsementCount.toLocaleString()} />
      <StatCard label="Tracked citations" value={author.citationCount.toLocaleString()} />
    </section>
  );
}
