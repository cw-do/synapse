import Link from "next/link";
import { DiscoverFeedCard } from "@/components/discover/discover-feed-card";
import { DiscoverSidebarSection } from "@/components/discover/discover-sidebar-section";
import { Chip } from "@/components/ui/chip";
import { ListRow } from "@/components/ui/list-row";
import { getSessionUser } from "@/lib/auth/session";
import {
  getDiscoverFeedPapersDb,
  getFavoritePaperSlugsForUserDb,
  getFollowingFeedForUserDb,
  getImpactSnapshotsDb,
  getPlaylistsForUserDb,
  getShortByPaperIdDb,
  getTopAuthorsDb,
  getTopicChipsDb,
  getTrendingPapersDb,
  getTrendingTopicsDb,
  searchCatalogDb,
} from "@/lib/db/queries";

type DiscoverPageProps = {
  searchParams: Promise<{
    q?: string;
    tag?: string;
    mode?: "recent" | "trending" | "following";
  }>;
};

export default async function DiscoverPage({ searchParams }: DiscoverPageProps) {
  const currentUser = await getSessionUser();
  const { q = "", tag = "", mode = "recent" } = await searchParams;
  const topicChips = await getTopicChipsDb();
  const trendingTopics = await getTrendingTopicsDb();
  const topAuthors = await getTopAuthorsDb();
  const impactSnapshots = await getImpactSnapshotsDb();
  const playlists = currentUser ? await getPlaylistsForUserDb(currentUser.id) : [];
  const favoriteSlugs = currentUser ? await getFavoritePaperSlugsForUserDb(currentUser.id) : [];

  const basePapers =
    mode === "trending"
      ? await getTrendingPapersDb()
      : mode === "following" && currentUser
        ? await getFollowingFeedForUserDb(currentUser.id)
        : await getDiscoverFeedPapersDb();

  const filteredPapers = basePapers.filter((paper) => {
    const queryMatch = q
      ? `${paper.title} ${paper.authors.join(" ")} ${paper.tags.join(" ")}`.toLowerCase().includes(q.toLowerCase())
      : true;
    const tagMatch = tag ? paper.tags.includes(tag) : true;
    return queryMatch && tagMatch;
  });

  const paperCards = await Promise.all(
    filteredPapers.map(async (paper) => ({
      paper,
      short: await getShortByPaperIdDb(paper.id),
    })),
  );
  const searchResults = q ? await searchCatalogDb(q) : { papers: [], authors: [], labs: [] };

  return (
    <section className="page-stack">
      <div className="surface-card ambient-panel rounded-[32px] p-8 lg:p-10">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-4xl">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-accent">Discovery Feed</p>
            <h1 className="mt-4 text-4xl font-semibold tracking-tight">Today&apos;s Research Feed</h1>
            <p className="mt-4 text-base leading-7 text-muted">
              Search across persisted papers, authors, and labs, then move between recent, trending, and following views without leaving the main discovery surface.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-[24px] border border-border bg-surface-muted px-5 py-4">
              <div className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Live Feed</div>
              <div className="mt-2 text-2xl font-semibold tracking-tight">{filteredPapers.length}</div>
              <div className="mt-1 text-sm text-muted">Matching research cards</div>
            </div>
            <Link
              href="/design/ui-concepts"
              className="rounded-[24px] border border-border-strong bg-surface px-5 py-4 text-sm font-semibold transition hover:bg-surface-muted"
            >
              Review UI Concepts
            </Link>
          </div>
        </div>

        <form className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1fr)_180px_auto]">
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Search papers, authors, or labs"
            className="rounded-[22px] border border-border bg-white px-5 py-4 text-sm outline-none transition focus:border-accent"
          />
          <select name="tag" defaultValue={tag} className="rounded-[22px] border border-border bg-white px-5 py-4 text-sm outline-none transition focus:border-accent">
            <option value="">All topics</option>
            {topicChips.map((chip) => (
              <option key={chip.id} value={chip.label}>
                {chip.label}
              </option>
            ))}
          </select>
          <button type="submit" className="rounded-[22px] bg-accent px-5 py-4 text-sm font-semibold text-white">
            Search
          </button>
        </form>

        <div className="mt-6 flex flex-wrap gap-3">
          {[
            { key: "recent", label: "Recent" },
            { key: "trending", label: "Trending" },
            { key: "following", label: "Following" },
          ].map((item) => (
            <a
              key={item.key}
              href={`/discover?mode=${item.key}${q ? `&q=${encodeURIComponent(q)}` : ""}${tag ? `&tag=${encodeURIComponent(tag)}` : ""}`}
              className={`rounded-full px-4 py-2 text-sm font-semibold ${mode === item.key ? "bg-accent text-white" : "border border-border bg-white text-muted"}`}
            >
              {item.label}
            </a>
          ))}
          {topicChips.map((chip) => (
            <a
              key={chip.id}
              href={`/discover?mode=${mode}${q ? `&q=${encodeURIComponent(q)}` : ""}&tag=${encodeURIComponent(chip.label)}`}
              className={tag === chip.label ? "rounded-full bg-accent px-4 py-2 text-sm font-semibold text-white" : ""}
            >
              <Chip active={tag === chip.label}>{chip.label}</Chip>
            </a>
          ))}
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_360px]">
        <div className="space-y-5">
          {paperCards.map(({ paper, short }) => (
            <DiscoverFeedCard
              key={paper.id}
              paper={paper}
              short={short}
              isFavorited={favoriteSlugs.includes(paper.slug)}
              playlists={playlists}
            />
          ))}
        </div>

        <aside className="space-y-5">
          {q ? (
            <DiscoverSidebarSection title="Search Results" subtitle="Matching entities across the production data model.">
              {searchResults.papers.map((paper) => (
                <ListRow key={paper.id} href={`/papers/${paper.slug}`} title={paper.title} meta="Paper" />
              ))}
              {searchResults.authors.map((author) => (
                <ListRow key={author.id} href={`/authors/${author.id}`} title={author.fullName} meta="Author" />
              ))}
              {searchResults.labs.map((lab) => (
                <ListRow key={lab.id} href={`/labs/${lab.id}`} title={lab.name} meta="Lab" />
              ))}
            </DiscoverSidebarSection>
          ) : null}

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
            subtitle="Operational product metrics now derived from live persisted entities."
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
