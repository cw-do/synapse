type StatCardProps = {
  label: string;
  value: string;
  delta?: string;
};

export function StatCard({ label, value, delta }: StatCardProps) {
  return (
    <article className="surface-card rounded-[24px] p-5">
      <div className="text-sm text-muted">{label}</div>
      <div className="mt-3 text-3xl font-semibold tracking-tight">{value}</div>
      {delta ? <div className="mt-2 text-sm text-teal">{delta}</div> : null}
    </article>
  );
}
