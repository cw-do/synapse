type AnalyticsHeroProps = {
  periodLabel?: string;
};

export function AnalyticsHero({ periodLabel }: AnalyticsHeroProps) {
  return (
    <section className="surface-card rounded-[32px] p-8 lg:p-10">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-4xl">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-accent">Analytics</p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight">Research Performance Analytics</h1>
          <p className="mt-4 text-base leading-7 text-muted">
            A production analytics command center for measuring feed reach, PDF opens,
            discussion quality, and growth across persisted platform activity.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-[24px] border border-border bg-surface-muted px-5 py-4">
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Date Range</div>
            <div className="mt-2 text-sm font-medium text-foreground">{periodLabel ?? "Last 30 days"}</div>
          </div>
          <div className="rounded-[24px] border border-border bg-surface-muted px-5 py-4">
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Selector</div>
            <div className="mt-2 text-sm font-medium text-foreground">Global platform profile</div>
          </div>
          <button type="button" className="rounded-[24px] bg-accent px-5 py-4 text-sm font-semibold text-white">
            Export
          </button>
        </div>
      </div>
    </section>
  );
}
