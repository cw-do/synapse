import Image from "next/image";
import { Chip } from "@/components/ui/chip";
import type { Lab } from "@/lib/data/types";

type LabProfileHeroProps = {
  lab: Lab;
};

export function LabProfileHero({ lab }: LabProfileHeroProps) {
  return (
    <section className="surface-card overflow-hidden rounded-[32px]">
      <div className="relative">
        <div className="h-48 bg-linear-to-r from-accent-soft via-white to-teal-soft sm:h-56" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(21,154,156,0.18),transparent_32%)]" />
      </div>

      <div className="px-8 pb-8 pt-0 lg:px-10 lg:pb-10">
        <div className="-mt-14 grid gap-6 xl:grid-cols-[150px_minmax(0,1fr)_minmax(260px,0.7fr)]">
          <div className="relative h-32 w-32 overflow-hidden rounded-[32px] border-4 border-white bg-white shadow-xl shadow-cyan-950/10">
            <Image
              src={lab.groupImageUrl}
              alt={lab.name}
              fill
              className="object-cover"
              sizes="128px"
              priority={lab.id === "open-materials-discovery-lab"}
            />
          </div>

          <div className="max-w-4xl">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-accent">Lab Profile</p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <h1 className="text-4xl font-semibold tracking-tight">{lab.name}</h1>
              {lab.verified ? (
                <Chip tone="teal" active size="sm">
                  Verified Lab
                </Chip>
              ) : null}
            </div>
            <p className="mt-3 text-base text-muted">
              {lab.institution} · PI {lab.piName}
            </p>
            <p className="mt-4 max-w-4xl text-base leading-7 text-muted">{lab.description}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {lab.tags.map((tag) => (
                <Chip key={tag}>{tag}</Chip>
              ))}
            </div>
          </div>

          <div className="rounded-[28px] border border-border bg-surface-muted p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Lab Snapshot</p>
            <div className="mt-4 space-y-3 text-sm text-muted">
              <div>Institution: {lab.institution}</div>
              <div>Principal investigator: {lab.piName}</div>
              <div>Followers: {lab.followerCount.toLocaleString()}</div>
              <div>Collaborations: {lab.collaborationCount}</div>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" className="rounded-full bg-accent px-4 py-2 text-sm font-semibold text-white">
                Follow
              </button>
              <button
                type="button"
                className="rounded-full border border-border-strong bg-white px-4 py-2 text-sm font-semibold"
              >
                Contact
              </button>
              <button
                type="button"
                className="rounded-full border border-border-strong bg-white px-4 py-2 text-sm font-semibold"
              >
                View Website
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
