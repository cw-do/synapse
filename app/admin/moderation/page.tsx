import { ModerationFilters } from "@/components/moderation/moderation-filters";
import { ModerationHero } from "@/components/moderation/moderation-hero";
import { ModerationKpiRow } from "@/components/moderation/moderation-kpi-row";
import { ModerationQueue } from "@/components/moderation/moderation-queue";
import { ModerationSidebar } from "@/components/moderation/moderation-sidebar";
import { getModerationAuditTrailDb, getModerationCasesDb, getModerationSupportDb } from "@/lib/db/queries";

type ModerationPageProps = {
  searchParams: Promise<{
    case?: string;
  }>;
};

export default async function ModerationPage({ searchParams }: ModerationPageProps) {
  const { case: selectedCaseId } = await searchParams;
  const cases = await getModerationCasesDb();
  const support = await getModerationSupportDb();
  const urgentCases = cases.filter((item) => item.severity === "high").length;
  const actionNeededCases = cases.filter((item) => item.status === "Action Needed").length;
  const resolvedToday = cases.filter((item) => item.status === "Resolved").length;
  const selectedCase = cases.find((item) => item.id === selectedCaseId) ?? cases[0];
  const auditTrail = await getModerationAuditTrailDb(selectedCase ? [selectedCase.id] : []);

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
          <ModerationQueue cases={cases} selectedCaseId={selectedCase?.id} />
        </div>

        <ModerationSidebar selectedCase={selectedCase} support={support} auditTrail={selectedCase ? auditTrail.get(selectedCase.id) : []} />
      </div>
    </section>
  );
}
