import { notFound } from "next/navigation";
import { EntityViewTracker } from "@/components/analytics/entity-view-tracker";
import { PaperCommentComposer } from "@/components/papers/paper-comment-composer";
import { PaperDetailHero } from "@/components/papers/paper-detail-hero";
import { PaperDetailSidebar } from "@/components/papers/paper-detail-sidebar";
import { PaperDiscussionThread } from "@/components/papers/paper-discussion-thread";
import { PaperPreviewPanel } from "@/components/papers/paper-preview-panel";
import { PanelHeader, SurfacePanel } from "@/components/ui/surface-panel";
import { TabRow } from "@/components/ui/tab-row";
import { getSessionUser } from "@/lib/auth/session";
import {
  getCommentsPageForPaperDb,
  getFavoritePaperSlugsForUserDb,
  getPaperByIdDb,
  getPaperDetailByIdDb,
  getPlaylistsForUserDb,
  getRelatedPapersDb,
  getShortByPaperIdDb,
} from "@/lib/db/queries";

type PaperPageProps = {
  params: Promise<{
    paperId: string;
  }>;
  searchParams: Promise<{
    comments?: string;
  }>;
};

export default async function PaperDetailPage({ params, searchParams }: PaperPageProps) {
  const { paperId } = await params;
  const { comments } = await searchParams;
  const paper = await getPaperByIdDb(paperId);

  if (!paper) {
    notFound();
  }

  const detail = await getPaperDetailByIdDb(paper.id);
  const short = await getShortByPaperIdDb(paper.id);
  const relatedPapers = await getRelatedPapersDb(paper.id);
  const currentUser = await getSessionUser();
  const favoriteSlugs = currentUser ? await getFavoritePaperSlugsForUserDb(currentUser.id) : [];
  const playlists = currentUser ? await getPlaylistsForUserDb(currentUser.id) : [];
  const commentLimit = Math.max(4, Number(comments ?? "6"));
  const commentPage = await getCommentsPageForPaperDb(paper.id, currentUser?.id, commentLimit);

  return (
    <section className="space-y-6">
      <EntityViewTracker entityType="paper" entityId={paper.id} />
      <PaperDetailHero paper={paper} isFavorited={favoriteSlugs.includes(paper.slug)} playlists={playlists} />

      {paper.status === "failed" ? (
        <div className="surface-card rounded-[24px] border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900">
          Processing failed for this upload. Return to the upload studio to retry the extraction job.
        </div>
      ) : paper.sourceType === "uploaded" && (!detail?.plainSummary || paper.status === "processing") ? (
        <div className="surface-card rounded-[24px] border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900">
          This paper is still processing. Summary, claims, and methods will appear once extraction completes.
        </div>
      ) : null}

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
              <div className="space-y-5">
                {currentUser ? (
                  <PaperCommentComposer paperSlug={paper.slug} />
                ) : (
                  <div className="rounded-[24px] border border-border bg-surface-muted p-4 text-sm text-muted">
                    Sign in to join the discussion, reply to critiques, and react to comments.
                  </div>
                )}
                <PaperDiscussionThread comments={commentPage.comments} currentUser={currentUser} paperSlug={paper.slug} />
                {commentPage.hasMore ? (
                  <a
                    href={`/papers/${paper.slug}?comments=${commentLimit + 6}`}
                    className="inline-flex rounded-full border border-border bg-white px-4 py-2.5 text-sm font-semibold text-foreground"
                  >
                    Load more comments
                  </a>
                ) : null}
              </div>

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
