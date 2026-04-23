import Link from "next/link";
import { getTrendingPapers } from "@/lib/data/selectors";

export default function TrendingPage() {
  const papers = getTrendingPapers();

  return (
    <section className="page-stack">
      <div className="surface-card ambient-panel rounded-[28px] p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-accent">Trending</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">Trending Research</h1>
        <p className="mt-4 max-w-3xl text-base leading-7 text-muted">
          Helper route backed by the same paper seed data used in the main discovery feed.
        </p>
      </div>
      {papers.map((paper) => (
        <Link key={paper.id} href={`/papers/${paper.id}`} className="surface-card block rounded-[24px] p-5 transition hover:-translate-y-0.5 hover:border-border-strong">
          <div className="font-semibold tracking-tight">{paper.title}</div>
          <div className="mt-2 text-sm text-muted">{paper.summaryShort}</div>
        </Link>
      ))}
    </section>
  );
}
