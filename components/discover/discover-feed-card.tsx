import Image from "next/image";
import Link from "next/link";
import { addToPlaylistAction, toggleFavoriteAction } from "@/app/actions/engagement";
import { Chip } from "@/components/ui/chip";
import type { Paper, Short } from "@/lib/data/types";

type DiscoverFeedCardProps = {
  paper: Paper;
  short?: Short;
  isFavorited?: boolean;
  playlists?: Array<{
    id: string;
    title: string;
  }>;
};

export function DiscoverFeedCard({ paper, short, isFavorited = false, playlists = [] }: DiscoverFeedCardProps) {
  return (
    <article className="surface-card overflow-hidden rounded-[30px]">
      <div className="grid gap-0 md:grid-cols-[205px_minmax(0,1fr)]">
        <div className="relative border-b border-border bg-linear-to-b from-accent-soft via-[#edf7fb] to-teal-soft md:border-b-0 md:border-r">
          <div className="relative m-4 h-[280px] overflow-hidden rounded-[24px] border border-white/80 bg-slate-900 shadow-lg shadow-cyan-950/10">
            <Image
              src={short?.previewImageUrl ?? paper.thumbnailUrl}
              alt={short?.title ?? paper.title}
              fill
              className="object-cover"
              sizes="205px"
              priority={paper.id === "paper-alphafold-3"}
            />
            <div className="absolute inset-0 bg-linear-to-t from-slate-950/80 via-slate-950/15 to-transparent" />
            <div className="absolute left-4 top-4 flex items-center gap-2">
              <span className="rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">
                Short Preview
              </span>
              {paper.trending ? (
                <span className="rounded-full bg-teal px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-white">
                  Trending
                </span>
              ) : null}
            </div>
            <div className="absolute inset-x-0 bottom-0 p-4 text-white">
              <div className="rounded-[20px] border border-white/15 bg-white/10 p-4 backdrop-blur-md">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-100/90">
                  {short?.status ?? "draft"}
                </p>
                <h2 className="mt-2 text-lg font-semibold leading-6">
                  {short?.title ?? "Research summary short"}
                </h2>
                <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-100/85">
                  <span>{paper.previewDurationSec}s preview</span>
                  <span>{short ? short.watchCount.toLocaleString() : "0"} watches</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 lg:p-7">
          <div className="flex flex-wrap items-center gap-2">
            {paper.tags.map((tag) => (
              <Chip key={tag} size="sm">
                {tag}
              </Chip>
            ))}
            {paper.verifiedDiscussion ? (
              <Chip tone="teal" active size="sm">
                Verified Discussion
              </Chip>
            ) : null}
          </div>

          <h2 className="mt-5 text-[1.85rem] font-semibold leading-9 tracking-tight text-balance">
            <Link href={`/papers/${paper.id}`} className="transition hover:text-accent">
              {paper.title}
            </Link>
          </h2>

          <p className="mt-3 text-sm text-muted">
            {paper.authors.join(", ")} / {paper.institution} / {paper.createdAtLabel}
          </p>

          <p className="mt-4 max-w-3xl text-base leading-7 text-muted">{paper.summaryShort}</p>

          <div className="mt-5 flex flex-wrap gap-3 text-sm text-muted">
            <span className="rounded-full bg-surface-muted px-3 py-2">{paper.views.toLocaleString()} views</span>
            <span className="rounded-full bg-surface-muted px-3 py-2">{paper.comments} comments</span>
            <span className="rounded-full bg-surface-muted px-3 py-2">{paper.endorsements} endorsements</span>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href={`/papers/${paper.id}`}
              className="rounded-full bg-accent px-5 py-3 text-sm font-semibold text-white transition hover:bg-accent-strong"
            >
              Read Paper
            </Link>
            <Link
              href={`/authors/${paper.authorIds[0]}`}
              className="rounded-full border border-border-strong bg-surface px-5 py-3 text-sm font-semibold transition hover:bg-surface-muted"
            >
              View Author
            </Link>
            <form action={toggleFavoriteAction}>
              <input type="hidden" name="paperSlug" value={paper.slug} />
              <button
                type="submit"
                className="rounded-full border border-border bg-surface px-5 py-3 text-sm font-semibold text-muted transition hover:border-border-strong hover:text-foreground"
              >
                {isFavorited ? "Favorited" : "Favorite"}
              </button>
            </form>
            {playlists.length ? (
              <form action={addToPlaylistAction} className="flex flex-wrap gap-2">
                <input type="hidden" name="paperSlug" value={paper.slug} />
                <select name="playlistId" className="rounded-full border border-border bg-surface px-4 py-3 text-sm font-semibold text-muted">
                  {playlists.map((playlist) => (
                    <option key={playlist.id} value={playlist.id}>
                      {playlist.title}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="rounded-full border border-border bg-surface px-5 py-3 text-sm font-semibold text-muted transition hover:border-border-strong hover:text-foreground"
                >
                  Playlist
                </button>
              </form>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}
