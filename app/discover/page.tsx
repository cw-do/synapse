import Link from "next/link";
import { DiscoverFeedCard } from "@/components/discover/discover-feed-card";
import { DiscoverSidebarSection } from "@/components/discover/discover-sidebar-section";
import { Chip } from "@/components/ui/chip";
import { ListRow } from "@/components/ui/list-row";
import {
  getDiscoverFeedPapers,
  getImpactSnapshots,
  getShortByPaperId,
  getTopAuthors,
  getTopicChips,
  getTrendingTopics,
} from "@/lib/data/selectors";

export default function DiscoverPage() {
  const papers = getDiscoverFeedPapers();
  const topicChips = getTopicChips();
  const trendingTopics = getTrendingTopics();
  const topAuthors = getTopAuthors();
  const impactSnapshots = getImpactSnapshots();

  return (
    <section className="page-stack">
      <div className="surface-card ambient-panel rounded-[32px] p-8 lg:p-10">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-4xl">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-accent">Discovery Feed</p>
            <h1 className="mt-4 text-4xl font-semibold tracking-tight">Today&apos;s Research Feed</h1>
            <p className="mt-4 text-base leading-7 text-muted">
              A desktop-first discovery surface for research shorts, paper detail entry points,
              and credible signals around what is resonating across the platform this week.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-[24px] border border-border bg-surface-muted px-5 py-4">
              <div className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Live Feed</div>
              <div className="mt-2 text-2xl font-semibold tracking-tight">{papers.length}</div>
              <div className="mt-1 text-sm text-muted">Seeded research cards on deck</div>
            </div>
            <Link
              href="/design/ui-concepts"
              className="rounded-[24px] border border-border-strong bg-surface px-5 py-4 text-sm font-semibold transition hover:bg-surface-muted"
            >
              Review UI Concepts
            </Link>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          {topicChips.map((chip, index) => (
            <Chip key={chip.id} active={index === 0}>
              {chip.label}
            </Chip>
          ))}
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_360px]">
        <div className="space-y-5">
          {papers.map((paper) => {
            const short = getShortByPaperId(paper.id);

            return <DiscoverFeedCard key={paper.id} paper={paper} short={short} />;
          })}
        </div>

        <aside className="space-y-5">
          <DiscoverSidebarSection
            title="Trending Topics"
            subtitle="What researchers are clicking into, saving, and debating right now."
          >
            {trendingTopics.map((topic) => (
              <ListRow key={topic.label} title={topic.label} meta={topic.momentum} />
            ))}
          </DiscoverSidebarSection>

          <DiscoverSidebarSection
            title="Top Authors This Week"
            subtitle="Profiles with the strongest recent mix of reputation, traction, and visibility."
          >
            {topAuthors.map((author) => (
              <ListRow
                key={author.id}
                href={`/authors/${author.id}`}
                title={author.fullName}
                meta={`Reputation ${author.reputationScore} / ${author.followerCount.toLocaleString()} followers`}
              />
            ))}
          </DiscoverSidebarSection>

          <DiscoverSidebarSection
            title="Impact Snapshot"
            subtitle="Quick product-story metrics for the investor and design-partner walkthrough."
          >
            {impactSnapshots.map((snapshot) => (
              <ListRow
                key={snapshot.label}
                title={snapshot.value}
                meta={snapshot.label}
                description={snapshot.delta}
              />
            ))}
          </DiscoverSidebarSection>
        </aside>
      </div>
    </section>
  );
}
