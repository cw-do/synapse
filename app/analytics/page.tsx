import { AnalyticsHero } from "@/components/analytics/analytics-hero";
import { AnalyticsKpiRow } from "@/components/analytics/analytics-kpi-row";
import { AnalyticsMainGrid } from "@/components/analytics/analytics-main-grid";
import { AnalyticsSidebar } from "@/components/analytics/analytics-sidebar";
import { getAnalyticsSummary, getAnalyticsSupport } from "@/lib/data/selectors";

export default function AnalyticsPage() {
  const summary = getAnalyticsSummary();
  const support = getAnalyticsSupport();

  return (
    <section className="space-y-6">
      <AnalyticsHero periodLabel={summary?.periodLabel} />
      <AnalyticsKpiRow summary={summary} />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.45fr)_360px]">
        <AnalyticsMainGrid support={support} />
        <AnalyticsSidebar support={support} />
      </div>
    </section>
  );
}
