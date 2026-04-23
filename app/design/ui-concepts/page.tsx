import Image from "next/image";

const conceptImages = Array.from({ length: 8 }, (_, index) => `/ui_concept/${index + 1}.png`);

export default function UiConceptsPage() {
  return (
    <section className="space-y-8">
      <div className="surface-card rounded-[28px] p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-accent">
          UI Concepts
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-balance">
          Reference gallery from <span className="font-mono text-2xl">./ui_concept/</span>
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-7 text-muted">
          Phase 1 exposes the provided design references through a route inside the app and mirrors
          them under <span className="font-mono text-sm">public/ui_concept/</span> for static use.
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        {conceptImages.map((src) => (
          <article key={src} className="surface-card overflow-hidden rounded-[28px]">
            <div className="border-b border-border px-5 py-4 text-sm font-medium text-muted">
              {src}
            </div>
            <div className="bg-surface-muted p-4">
              <Image
                src={src}
                alt={`Synapse UI concept ${src}`}
                width={1600}
                height={1000}
                className="h-auto w-full rounded-[20px] border border-border"
                priority
              />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
