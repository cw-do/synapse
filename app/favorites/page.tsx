import Link from "next/link";
import { getSessionUser } from "@/lib/auth/session";
import { getFavoritesForUserDb } from "@/lib/db/queries";

export default async function FavoritesPage() {
  const currentUser = await getSessionUser();
  const papers = currentUser ? await getFavoritesForUserDb(currentUser.id) : [];

  return (
    <section className="page-stack">
      <div className="surface-card ambient-panel rounded-[28px] p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-accent">Favorites</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">Favorite Papers</h1>
        <p className="mt-4 max-w-3xl text-base leading-7 text-muted">
          Your persistent research queue, backed by real favorite records.
        </p>
      </div>
      {!currentUser ? (
        <div className="surface-card rounded-[24px] p-5 text-sm text-muted">
          Sign in to favorite papers and keep a persistent reading queue.
        </div>
      ) : null}
      {papers.map((paper) => (
        <Link key={paper.id} href={`/papers/${paper.id}`} className="surface-card block rounded-[24px] p-5 transition hover:-translate-y-0.5 hover:border-border-strong">
          <div className="font-semibold tracking-tight">{paper.title}</div>
          <div className="mt-2 text-sm text-muted">{paper.summaryShort}</div>
        </Link>
      ))}
    </section>
  );
}
