import { Chip } from "@/components/ui/chip";
import { PanelHeader, SurfacePanel } from "@/components/ui/surface-panel";

type ModerationFiltersProps = {
  filters: string[];
};

export function ModerationFilters({ filters }: ModerationFiltersProps) {
  return (
    <SurfacePanel>
      <PanelHeader title="Queue Filters" />
      <div className="mt-4 flex flex-wrap gap-3">
        {filters.map((filter, index) => (
          <Chip key={filter} active={index === 0}>
            {filter}
          </Chip>
        ))}
      </div>
      <p className="mt-4 text-sm leading-6 text-muted">
        Filters stay static in the demo, but the seeded queue is organized to show urgency,
        framing risk, conduct issues, and account abuse.
      </p>
    </SurfacePanel>
  );
}
