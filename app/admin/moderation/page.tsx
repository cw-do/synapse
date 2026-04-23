import { ModerationFilters } from "@/components/moderation/moderation-filters";
import { ModerationHero } from "@/components/moderation/moderation-hero";
import { ModerationKpiRow } from "@/components/moderation/moderation-kpi-row";
import { ModerationQueue } from "@/components/moderation/moderation-queue";
import { ModerationSidebar } from "@/components/moderation/moderation-sidebar";
import { getModerationCases, getModerationSupport } from "@/lib/data/selectors";

export default function ModerationPage() {
  const cases = getModerationCases();
  const support = getModerationSupport();
  const urgentCases = cases.filter((item) => item.severity === "high").length;
  const actionNeededCases = cases.filter((item) => item.status === "Action Needed").length;
  const resolvedToday = cases.filter((item) => item.status === "Resolved").length;
  const selectedCase = cases[0];

  return (
    <section className="space-y-6">
      <ModerationHero queueSize={cases.length} urgentCases={urgentCases} />

      <ModerationKpiRow
        totalCases={cases.length}
        urgentCases={urgentCases}
        actionNeededCases={actionNeededCases}
        resolvedToday={resolvedToday}
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_360px]">
        <div className="space-y-6">
          <ModerationFilters filters={support.filters} />
          <ModerationQueue cases={cases} />
        </div>

        <ModerationSidebar selectedCase={selectedCase} support={support} />
      </div>
    </section>
  );
}
