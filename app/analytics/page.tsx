import { AnalyticsHero } from "@/components/analytics/analytics-hero";
import { AnalyticsKpiRow } from "@/components/analytics/analytics-kpi-row";
import { AnalyticsMainGrid } from "@/components/analytics/analytics-main-grid";
import { AnalyticsSidebar } from "@/components/analytics/analytics-sidebar";
import { getAnalyticsSummaryDb, getAnalyticsSupportDb } from "@/lib/db/queries";

export default async function AnalyticsPage() {
  const summary = await getAnalyticsSummaryDb();
  const support = await getAnalyticsSupportDb();

  return (
    <section className="space-y-6">
      <AnalyticsHero periodLabel={summary?.periodLabel} />
      <AnalyticsKpiRow summary={summary} />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.45fr)_360px]">
        <AnalyticsMainGrid support={support.support} chartValues={support.chartValues} funnel={support.funnel} />
        <AnalyticsSidebar support={support.support} />
      </div>
    </section>
  );
}
