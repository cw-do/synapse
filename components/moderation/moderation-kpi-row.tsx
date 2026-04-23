import { StatCard } from "@/components/ui/stat-card";

type ModerationKpiRowProps = {
  totalCases: number;
  urgentCases: number;
  actionNeededCases: number;
  resolvedToday: number;
};

export function ModerationKpiRow({
  totalCases,
  urgentCases,
  actionNeededCases,
  resolvedToday,
}: ModerationKpiRowProps) {
  return (
    <section className="grid gap-4 md:grid-cols-4">
      <StatCard label="Flagged items" value={totalCases.toString()} />
      <StatCard label="Urgent cases" value={urgentCases.toString()} />
      <StatCard label="Needs action" value={actionNeededCases.toString()} />
      <StatCard label="Resolved today" value={resolvedToday.toString()} />
    </section>
  );
}
