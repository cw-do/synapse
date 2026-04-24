import Link from "next/link";
import { notFound } from "next/navigation";
import { deletePlaylistAction, removePlaylistItemAction, updatePlaylistAction } from "@/app/actions/engagement";
import { getSessionUser } from "@/lib/auth/session";
import { getPlaylistBySlugDb } from "@/lib/db/queries";

type PlaylistPageProps = {
  params: Promise<{
    playlistSlug: string;
  }>;
};

export default async function PlaylistDetailPage({ params }: PlaylistPageProps) {
  const currentUser = await getSessionUser();
  const { playlistSlug } = await params;

  if (!currentUser) {
    notFound();
  }

  const playlistData = await getPlaylistBySlugDb(currentUser.id, playlistSlug);
  if (!playlistData) {
    notFound();
  }

  return (
    <section className="page-stack">
      <div className="surface-card rounded-[28px] p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-accent">Playlist</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">{playlistData.playlist.title}</h1>
        <p className="mt-4 max-w-3xl text-base leading-7 text-muted">{playlistData.playlist.description}</p>
      </div>

      <form action={updatePlaylistAction} className="surface-card rounded-[24px] p-5">
        <input type="hidden" name="playlistId" value={playlistData.playlist.id} />
        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_180px_auto_auto]">
          <input name="title" defaultValue={playlistData.playlist.title} className="rounded-[18px] border border-border bg-white px-4 py-3 text-sm" required />
          <input name="description" defaultValue={playlistData.playlist.description ?? ""} className="rounded-[18px] border border-border bg-white px-4 py-3 text-sm" />
          <select name="visibility" defaultValue={playlistData.playlist.visibility} className="rounded-[18px] border border-border bg-white px-4 py-3 text-sm">
            <option value="public">Public</option>
            <option value="private">Private</option>
          </select>
          <button type="submit" className="rounded-[18px] border border-border bg-white px-4 py-3 text-sm font-semibold">
            Save playlist
          </button>
          <button formAction={deletePlaylistAction} type="submit" className="rounded-[18px] border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
            Delete
          </button>
        </div>
      </form>

      <div className="grid gap-4">
        {playlistData.items.map(({ playlistItemId, paper }) => (
          <div key={playlistItemId} className="surface-card rounded-[24px] p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <Link href={`/papers/${paper.slug}`} className="text-lg font-semibold tracking-tight">
                  {paper.title}
                </Link>
                <div className="mt-2 text-sm text-muted">{paper.summaryShort}</div>
              </div>
              <form action={removePlaylistItemAction}>
                <input type="hidden" name="playlistItemId" value={playlistItemId} />
                <input type="hidden" name="playlistSlug" value={playlistSlug} />
                <button type="submit" className="rounded-[18px] border border-border bg-white px-4 py-3 text-sm font-semibold">
                  Remove
                </button>
              </form>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
