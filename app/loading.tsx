export default function Loading() {
  return (
    <section className="page-stack">
      <div className="surface-card ambient-panel rounded-[32px] p-8 lg:p-10">
        <div className="h-4 w-36 rounded-full bg-accent-soft" />
        <div className="mt-5 h-12 max-w-xl rounded-2xl bg-surface-muted" />
        <div className="mt-4 h-5 max-w-3xl rounded-full bg-surface-muted" />
        <div className="mt-2 h-5 max-w-2xl rounded-full bg-surface-muted" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.45fr)_360px]">
        <div className="space-y-6">
          {[0, 1].map((item) => (
            <div key={item} className="surface-card rounded-[30px] p-6">
              <div className="h-48 rounded-[24px] bg-surface-muted" />
              <div className="mt-5 h-8 max-w-3xl rounded-2xl bg-surface-muted" />
              <div className="mt-3 h-5 max-w-2xl rounded-full bg-surface-muted" />
              <div className="mt-5 flex gap-3">
                <div className="h-10 w-28 rounded-full bg-surface-muted" />
                <div className="h-10 w-28 rounded-full bg-surface-muted" />
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-6">
          {[0, 1, 2].map((item) => (
            <div key={item} className="surface-card rounded-[28px] p-6">
              <div className="h-6 w-40 rounded-full bg-surface-muted" />
              <div className="mt-5 space-y-3">
                {[0, 1, 2].map((line) => (
                  <div key={line} className="h-16 rounded-2xl bg-surface-muted" />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
