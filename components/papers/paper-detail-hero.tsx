import Link from "next/link";
import { addToPlaylistAction, toggleFavoriteAction } from "@/app/actions/engagement";
import { Chip } from "@/components/ui/chip";
import type { Paper } from "@/lib/data/types";

type PaperDetailHeroProps = {
  paper: Paper;
  isFavorited?: boolean;
  playlists?: Array<{
    id: string;
    slug: string;
    title: string;
  }>;
};

export function PaperDetailHero({ paper, isFavorited = false, playlists = [] }: PaperDetailHeroProps) {
  return (
    <section className="surface-card rounded-[32px] p-8 lg:p-10">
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

      <div className="mt-5 grid gap-6 xl:grid-cols-[minmax(0,1fr)_280px]">
        <div>
          <h1 className="max-w-5xl text-4xl font-semibold tracking-tight text-balance">{paper.title}</h1>
          <p className="mt-4 text-base leading-7 text-muted">
            {paper.authors.join(", ")} / {paper.institution} / {paper.sourceLabel}
            {paper.doi ? ` / DOI ${paper.doi}` : ""}
          </p>
          <p className="mt-4 max-w-4xl text-base leading-7 text-muted">{paper.abstractPlain}</p>
        </div>

        <div className="rounded-[28px] border border-border bg-surface-muted p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Source Snapshot</p>
          <div className="mt-4 space-y-3 text-sm text-muted">
            <div>Source type: {paper.sourceType}</div>
            <div>Imported from: {paper.sourceLabel}</div>
            <div>Created: {paper.createdAtLabel}</div>
            <div>Tracked citations: {paper.citationsTracked}</div>
          </div>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <form action={toggleFavoriteAction}>
          <input type="hidden" name="paperSlug" value={paper.slug} />
          <button type="submit" className="rounded-full bg-accent px-5 py-3 text-sm font-semibold text-white">
            {isFavorited ? "Favorited" : "Favorite"}
          </button>
        </form>
        <button type="button" className="rounded-full border border-border-strong bg-surface px-5 py-3 text-sm font-semibold">
          Share
        </button>
        <Link href={`/papers/${paper.slug}/pdf`} className="rounded-full border border-border-strong bg-surface px-5 py-3 text-sm font-semibold">
          Read PDF
        </Link>
        {playlists.length ? (
          <form action={addToPlaylistAction} className="flex flex-wrap gap-2">
            <input type="hidden" name="paperSlug" value={paper.slug} />
            <select
              name="playlistId"
              className="rounded-full border border-border-strong bg-surface px-4 py-3 text-sm font-semibold text-muted"
              defaultValue={playlists[0].id}
            >
              {playlists.map((playlist) => (
                <option key={playlist.id} value={playlist.id}>
                  {playlist.title}
                </option>
              ))}
            </select>
            <button type="submit" className="rounded-full border border-border-strong bg-surface px-5 py-3 text-sm font-semibold">
              Add to Playlist
            </button>
          </form>
        ) : null}
      </div>
    </section>
  );
}
