import Link from "next/link";
import { getFollowingFeed } from "@/lib/data/selectors";

export default function FollowingPage() {
  const papers = getFollowingFeed();

  return (
    <section className="page-stack">
      <div className="surface-card ambient-panel rounded-[28px] p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-accent">Following</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">Following Feed</h1>
        <p className="mt-4 max-w-3xl text-base leading-7 text-muted">
          Personalized demo feed seeded from followed authors and labs.
        </p>
      </div>
      {papers.map((paper) => (
        <Link key={paper.id} href={`/papers/${paper.id}`} className="surface-card block rounded-[24px] p-5 transition hover:-translate-y-0.5 hover:border-border-strong">
          <div className="font-semibold tracking-tight">{paper.title}</div>
          <div className="mt-2 text-sm text-muted">{paper.authors.join(", ")}</div>
        </Link>
      ))}
    </section>
  );
}
