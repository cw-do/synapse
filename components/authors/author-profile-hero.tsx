import Image from "next/image";
import { followEntityAction } from "@/app/actions/engagement";
import { Chip } from "@/components/ui/chip";
import type { AuthorProfile } from "@/lib/data/types";

type AuthorProfileHeroProps = {
  author: AuthorProfile;
  cvEntries: Array<{
    title: string;
    organization: string | null;
    sectionType: string;
    description: string | null;
  }>;
};

export function AuthorProfileHero({ author, cvEntries }: AuthorProfileHeroProps) {
  return (
    <section className="surface-card rounded-[32px] p-8 lg:p-10">
      <div className="grid gap-6 xl:grid-cols-[140px_minmax(0,1fr)_minmax(280px,0.8fr)]">
        <div className="relative h-32 w-32 overflow-hidden rounded-[32px] border border-border bg-surface-muted shadow-lg shadow-cyan-950/8">
          <Image src={author.avatarUrl} alt={author.fullName} fill className="object-cover" sizes="128px" priority={author.id === "alex-chen"} />
        </div>

        <div className="max-w-4xl">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-accent">Author Profile</p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <h1 className="text-4xl font-semibold tracking-tight">{author.fullName}</h1>
            {author.verified ? (
              <Chip tone="teal" active size="sm">
                Verified
              </Chip>
            ) : null}
          </div>
          <p className="mt-3 text-base text-muted">
            {author.title} / {author.institution} / {author.department}
          </p>
          <p className="mt-4 max-w-4xl text-base leading-7 text-muted">{author.bio}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {author.topics.map((topic) => (
              <Chip key={topic}>{topic}</Chip>
            ))}
          </div>
        </div>

        <div className="rounded-[28px] border border-border bg-surface-muted p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Living CV</p>
          <div className="mt-4 space-y-3 text-sm text-muted">
            <div>{author.location}</div>
            <div>{author.email}</div>
            <div>ORCID {author.orcid}</div>
            <div>{author.website.replace("https://", "")}</div>
          </div>
          <div className="mt-5 space-y-3 rounded-[22px] border border-border bg-white p-4">
            {cvEntries.slice(0, 3).map((entry) => (
              <div key={`${entry.sectionType}-${entry.title}`}>
                <div className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">{entry.sectionType}</div>
                <div className="mt-1 text-sm font-semibold text-foreground">{entry.title}</div>
                <div className="text-sm text-muted">{entry.organization}</div>
              </div>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <form action={followEntityAction}>
              <input type="hidden" name="targetType" value="author" />
              <input type="hidden" name="targetId" value={author.id} />
              <input type="hidden" name="redirectPath" value={`/authors/${author.id}`} />
              <button type="submit" className="rounded-full bg-accent px-4 py-2 text-sm font-semibold text-white">
                Follow author
              </button>
            </form>
            <form action={followEntityAction}>
              <input type="hidden" name="targetType" value="user" />
              <input type="hidden" name="targetId" value={author.id} />
              <input type="hidden" name="redirectPath" value={`/authors/${author.id}`} />
              <button type="submit" className="rounded-full border border-border-strong bg-white px-4 py-2 text-sm font-semibold">
                Follow account
              </button>
            </form>
            <a href="/settings" className="rounded-full border border-border-strong bg-white px-4 py-2 text-sm font-semibold">
              Edit CV
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
