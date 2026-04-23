type SimpleRoutePageProps = {
  title: string;
  description: string;
};

export function SimpleRoutePage({ title, description }: SimpleRoutePageProps) {
  return (
    <section className="surface-card rounded-[28px] p-8">
      <p className="text-sm font-semibold uppercase tracking-[0.24em] text-accent">Helper Route</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-4 max-w-3xl text-base leading-7 text-muted">{description}</p>
    </section>
  );
}
