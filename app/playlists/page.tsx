import Link from "next/link";
import { createPlaylistAction } from "@/app/actions/engagement";
import { getSessionUser } from "@/lib/auth/session";
import { getPlaylistsForUserDb } from "@/lib/db/queries";

export default async function PlaylistsPage() {
  const currentUser = await getSessionUser();
  const playlists = currentUser ? await getPlaylistsForUserDb(currentUser.id) : [];

  return (
    <section className="page-stack">
      <div className="surface-card ambient-panel rounded-[28px] p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-accent">Playlists</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">Research Playlists</h1>
        <p className="mt-4 max-w-3xl text-base leading-7 text-muted">
          Organize papers into reusable reading queues, topic packs, and lab-meeting collections.
        </p>
      </div>

      {!currentUser ? (
        <div className="surface-card rounded-[24px] p-5 text-sm text-muted">
          Sign in to create and manage playlists.
        </div>
      ) : (
        <>
          <form action={createPlaylistAction} className="surface-card rounded-[24px] p-5">
            <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_180px_auto]">
              <input name="title" placeholder="Playlist title" className="rounded-[18px] border border-border bg-white px-4 py-3 text-sm" required />
              <input name="description" placeholder="Short description" className="rounded-[18px] border border-border bg-white px-4 py-3 text-sm" />
              <select name="visibility" className="rounded-[18px] border border-border bg-white px-4 py-3 text-sm">
                <option value="public">Public</option>
                <option value="private">Private</option>
              </select>
              <button type="submit" className="rounded-[18px] bg-accent px-4 py-3 text-sm font-semibold text-white">
                Create playlist
              </button>
            </div>
          </form>

          <div className="grid gap-4">
            {playlists.map((playlist) => (
              <Link key={playlist.id} href={`/playlists/${playlist.slug}`} className="surface-card rounded-[24px] p-5 transition hover:-translate-y-0.5 hover:border-border-strong">
                <div className="text-lg font-semibold tracking-tight">{playlist.title}</div>
                <div className="mt-2 text-sm text-muted">{playlist.description}</div>
                <div className="mt-3 text-xs font-semibold uppercase tracking-[0.18em] text-muted">{playlist.visibility}</div>
              </Link>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
