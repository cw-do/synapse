import Link from "next/link";
import { getReviewHighlights } from "@/lib/data/selectors";

export default function ReviewsPage() {
  const comments = getReviewHighlights();

  return (
    <section className="page-stack">
      <div className="surface-card ambient-panel rounded-[28px] p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-accent">Reviews</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">Review Highlights</h1>
        <p className="mt-4 max-w-3xl text-base leading-7 text-muted">
          Highlighted critique and author response excerpts seeded from paper discussions.
        </p>
      </div>
      {comments.map((comment) => (
        <Link key={comment.id} href={`/papers/${comment.paperId}`} className="surface-card block rounded-[24px] p-5 transition hover:-translate-y-0.5 hover:border-border-strong">
          <div className="font-semibold tracking-tight">{comment.authorName}</div>
          <div className="mt-2 text-sm text-muted">{comment.body}</div>
        </Link>
      ))}
    </section>
  );
}
