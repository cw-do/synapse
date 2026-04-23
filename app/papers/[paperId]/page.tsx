import { notFound } from "next/navigation";
import { PaperDetailHero } from "@/components/papers/paper-detail-hero";
import { PaperDetailSidebar } from "@/components/papers/paper-detail-sidebar";
import { PaperDiscussionThread } from "@/components/papers/paper-discussion-thread";
import { PaperPreviewPanel } from "@/components/papers/paper-preview-panel";
import { PanelHeader, SurfacePanel } from "@/components/ui/surface-panel";
import { TabRow } from "@/components/ui/tab-row";
import { getCommentsForPaper, getPaperById, getPaperDetailById, getRelatedPapers, getShortByPaperId } from "@/lib/data/selectors";

type PaperPageProps = {
  params: Promise<{
    paperId: string;
  }>;
};

export default async function PaperDetailPage({ params }: PaperPageProps) {
  const { paperId } = await params;
  const paper = getPaperById(paperId);

  if (!paper) {
    notFound();
  }

  const detail = getPaperDetailById(paper.id);
  const short = getShortByPaperId(paper.id);
  const paperComments = getCommentsForPaper(paper.id);
  const relatedPapers = getRelatedPapers(paper.id);

  return (
    <section className="space-y-6">
      <PaperDetailHero paper={paper} />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.45fr)_360px]">
        <div className="space-y-6">
          <PaperPreviewPanel paper={paper} short={short} detail={detail} />

          <section className="grid gap-6 lg:grid-cols-2">
            <SurfacePanel>
              <PanelHeader title="Key Claims" />
              <ul className="mt-4 space-y-3">
                {(detail?.keyClaims ?? []).map((claim) => (
                  <li key={claim} className="rounded-2xl border border-border bg-surface-muted px-4 py-3 text-sm leading-7 text-muted">
                    {claim}
                  </li>
                ))}
              </ul>
            </SurfacePanel>

            <SurfacePanel>
              <PanelHeader title="Limitations" />
              <ul className="mt-4 space-y-3">
                {(detail?.limitations ?? []).map((item) => (
                  <li key={item} className="rounded-2xl border border-border bg-surface-muted px-4 py-3 text-sm leading-7 text-muted">
                    {item}
                  </li>
                ))}
              </ul>
            </SurfacePanel>
          </section>

          <SurfacePanel>
            <TabRow items={["Overview", "Discussion", "Figures", "Methods", "Reviews"]} activeIndex={1} />

            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              <PaperDiscussionThread comments={paperComments} />

              <div className="space-y-5">
                <div className="rounded-2xl border border-border bg-surface-muted p-4">
                  <h3 className="text-lg font-semibold tracking-tight">Figures</h3>
                  <ul className="mt-3 space-y-2 text-sm leading-7 text-muted">
                    {(detail?.figures ?? []).map((item) => <li key={item}>{item}</li>)}
                  </ul>
                </div>
                <div className="rounded-2xl border border-border bg-surface-muted p-4">
                  <h3 className="text-lg font-semibold tracking-tight">Methods</h3>
                  <ul className="mt-3 space-y-2 text-sm leading-7 text-muted">
                    {(detail?.methods ?? []).map((item) => <li key={item}>{item}</li>)}
                  </ul>
                </div>
                <div className="rounded-2xl border border-border bg-surface-muted p-4">
                  <h3 className="text-lg font-semibold tracking-tight">Reviews</h3>
                  <ul className="mt-3 space-y-2 text-sm leading-7 text-muted">
                    {(detail?.reviews ?? []).map((item) => <li key={item}>{item}</li>)}
                  </ul>
                </div>
              </div>
            </div>
          </SurfacePanel>
        </div>

        <PaperDetailSidebar paper={paper} relatedPapers={relatedPapers} />
      </div>
    </section>
  );
}
