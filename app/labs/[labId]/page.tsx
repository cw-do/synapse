import { notFound } from "next/navigation";
import { LabMetricsStrip } from "@/components/labs/lab-metrics-strip";
import { LabProfileHero } from "@/components/labs/lab-profile-hero";
import { LabProfileSidebar } from "@/components/labs/lab-profile-sidebar";
import { LabPublicationsPanel } from "@/components/labs/lab-publications-panel";
import { getAnalyticsForEntityDb, getLabByIdDb, getLabDetailByIdDb, getPapersByLabIdDb } from "@/lib/db/queries";

type LabPageProps = {
  params: Promise<{
    labId: string;
  }>;
};

export default async function LabProfilePage({ params }: LabPageProps) {
  const { labId } = await params;
  const lab = await getLabByIdDb(labId);

  if (!lab) {
    notFound();
  }

  const detail = await getLabDetailByIdDb(lab.id);
  const labPapers = await getPapersByLabIdDb(lab.id);
  const metrics = await getAnalyticsForEntityDb("lab", lab.id);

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
