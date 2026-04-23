import Link from "next/link";

type PageIntroProps = {
  eyebrow: string;
  title: string;
  description: string;
  highlights: string[];
  primaryAction: {
    href: string;
    label: string;
  };
  secondaryAction: {
    href: string;
    label: string;
  };
};

export function PageIntro({
  eyebrow,
  title,
  description,
  highlights,
  primaryAction,
  secondaryAction,
}: PageIntroProps) {
  return (
    <section className="space-y-6">
      <div className="surface-card rounded-[32px] p-8 lg:p-10">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-accent">{eyebrow}</p>
        <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <h1 className="text-4xl font-semibold tracking-tight text-balance">{title}</h1>
            <p className="mt-4 text-base leading-7 text-muted">{description}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href={primaryAction.href}
              className="rounded-full bg-accent px-5 py-3 text-sm font-semibold text-white transition hover:bg-accent-strong"
            >
              {primaryAction.label}
            </Link>
            <Link
              href={secondaryAction.href}
              className="rounded-full border border-border-strong bg-surface px-5 py-3 text-sm font-semibold text-foreground transition hover:bg-surface-muted"
            >
              {secondaryAction.label}
            </Link>
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(320px,0.8fr)]">
        <article className="surface-card rounded-[28px] p-8">
          <h2 className="text-xl font-semibold tracking-tight">Scaffold Scope</h2>
          <ul className="mt-5 space-y-4 text-sm leading-7 text-muted">
            {highlights.map((item) => (
              <li key={item} className="rounded-2xl border border-border bg-surface-muted px-4 py-3">
                {item}
              </li>
            ))}
          </ul>
        </article>

        <aside className="space-y-6">
          <article className="surface-card rounded-[28px] p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-teal">
              Demo Notes
            </p>
            <p className="mt-4 text-sm leading-7 text-muted">
              The Phase 1 scaffold intentionally stops at routing, shell layout, theme tokens, and
              reference asset support. Data and feature logic stay for later phases.
            </p>
          </article>

          <article className="surface-card rounded-[28px] p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-teal">
              Next Steps
            </p>
            <p className="mt-4 text-sm leading-7 text-muted">
              Phase 2 can plug in typed seed data from <span className="font-mono">lib/data/</span>
              , followed by reusable UI primitives and page-specific content.
            </p>
          </article>
        </aside>
      </div>
    </section>
  );
}
