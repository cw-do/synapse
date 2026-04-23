import { notFound } from "next/navigation";
import { LabMetricsStrip } from "@/components/labs/lab-metrics-strip";
import { LabProfileHero } from "@/components/labs/lab-profile-hero";
import { LabProfileSidebar } from "@/components/labs/lab-profile-sidebar";
import { LabPublicationsPanel } from "@/components/labs/lab-publications-panel";
import { getAnalyticsForEntity, getLabById, getLabDetailById, getPapersByLabId } from "@/lib/data/selectors";

type LabPageProps = {
  params: Promise<{
    labId: string;
  }>;
};

export default async function LabProfilePage({ params }: LabPageProps) {
  const { labId } = await params;
  const lab = getLabById(labId);

  if (!lab) {
    notFound();
  }

  const detail = getLabDetailById(lab.id);
  const labPapers = getPapersByLabId(lab.id);
  const metrics = getAnalyticsForEntity("lab", lab.id);

  return (
    <section className="space-y-6">
      <LabProfileHero lab={lab} />
      <LabMetricsStrip lab={lab} />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.45fr)_360px]">
        <div className="space-y-6">
          <LabPublicationsPanel papers={labPapers} />
        </div>

        <LabProfileSidebar detail={detail} metrics={metrics} />
      </div>
    </section>
  );
}
