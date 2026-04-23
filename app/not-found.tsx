import Link from "next/link";

export default function NotFound() {
  return (
    <section className="page-stack">
      <div className="surface-card ambient-panel rounded-[32px] p-8 lg:p-10">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-accent">Not Found</p>
        <h1 className="mt-4 max-w-2xl text-4xl font-semibold tracking-tight text-balance">
          This demo route or seeded entity is not available.
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-7 text-muted">
          The requested paper, author, lab, or route does not exist in the current Synapse demo
          seed set. Use one of the primary product surfaces below to continue the walkthrough.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/discover"
            className="rounded-full bg-accent px-5 py-3 text-sm font-semibold text-white transition hover:bg-accent-strong"
          >
            Go to Discover
          </Link>
          <Link
            href="/design/ui-concepts"
            className="rounded-full border border-border-strong bg-surface px-5 py-3 text-sm font-semibold text-foreground transition hover:bg-surface-muted"
          >
            Review UI Concepts
          </Link>
        </div>
      </div>
    </section>
  );
}
