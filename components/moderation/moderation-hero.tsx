type ModerationHeroProps = {
  queueSize: number;
  urgentCases: number;
};

export function ModerationHero({ queueSize, urgentCases }: ModerationHeroProps) {
  return (
    <section className="surface-card rounded-[32px] p-8 lg:p-10">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-4xl">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-accent">Trust and Moderation</p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight">Admin Review Queue</h1>
          <p className="mt-4 text-base leading-7 text-muted">
            A persisted moderation command center for reviewing flagged papers, comments,
            accounts, labs, and playlists with clear severity, status, and audit context.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-[24px] border border-border bg-surface-muted px-5 py-4">
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Queue</div>
            <div className="mt-2 text-sm font-medium text-foreground">{queueSize} active cases</div>
          </div>
          <div className="rounded-[24px] border border-border bg-surface-muted px-5 py-4">
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Urgent</div>
            <div className="mt-2 text-sm font-medium text-foreground">{urgentCases} high-severity items</div>
          </div>
          <button type="button" className="rounded-[24px] bg-accent px-5 py-4 text-sm font-semibold text-white">
            Export queue
          </button>
        </div>
      </div>
    </section>
  );
}
