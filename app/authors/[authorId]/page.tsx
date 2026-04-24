import { notFound } from "next/navigation";
import { AuthorMetricsStrip } from "@/components/authors/author-metrics-strip";
import { AuthorProfileHero } from "@/components/authors/author-profile-hero";
import { AuthorProfileSidebar } from "@/components/authors/author-profile-sidebar";
import { AuthorPublicationsPanel } from "@/components/authors/author-publications-panel";
import { getAnalyticsForEntityDb, getAuthorByIdDb, getAuthorCvEntriesDb, getPapersByAuthorIdDb } from "@/lib/db/queries";

type AuthorPageProps = {
  params: Promise<{
    authorId: string;
  }>;
};

export default async function AuthorProfilePage({ params }: AuthorPageProps) {
  const { authorId } = await params;
  const author = await getAuthorByIdDb(authorId);

  if (!author) {
    notFound();
  }

  const authoredPapers = await getPapersByAuthorIdDb(author.id);
  const metrics = await getAnalyticsForEntityDb("author", author.id);
  const cvEntries = await getAuthorCvEntriesDb(author.id);

  return (
    <section className="space-y-6">
      <AuthorProfileHero author={author} cvEntries={cvEntries} />
      <AuthorMetricsStrip author={author} />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.45fr)_360px]">
        <div className="space-y-6">
          <AuthorPublicationsPanel papers={authoredPapers} />
        </div>

        <AuthorProfileSidebar author={author} metrics={metrics} />
      </div>
    </section>
  );
}
