import Image from "next/image";
import { PanelHeader, SurfacePanel } from "@/components/ui/surface-panel";
import type { Short, UploadStudioSeed } from "@/lib/data/types";

type UploadShortPreviewProps = {
  short?: Short;
  textModel: string;
  imageModel: string;
  seed: UploadStudioSeed;
};

export function UploadShortPreview({ short, textModel, imageModel, seed }: UploadShortPreviewProps) {
  return (
    <SurfacePanel>
      <PanelHeader
        title="Customize your short"
        description="Tune target length, voice, and visual treatment before generating a feed-ready research short."
      />

      <div className="mt-5 grid gap-6 xl:grid-cols-[minmax(0,1.05fr)_320px]">
        <div className="space-y-6">
          <section className="rounded-[24px] border border-border bg-surface-muted/65 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold tracking-tight">Script</h3>
                <p className="mt-1 text-sm text-muted">Draft at approximately 95 words with a discussion-friendly framing.</p>
              </div>
              <button
                type="button"
                className="rounded-full border border-border px-3 py-1.5 text-xs font-semibold text-muted transition hover:border-accent hover:text-accent"
              >
                Edit script
              </button>
            </div>
            <p className="mt-4 text-sm leading-7 text-muted">{short?.scriptText}</p>
          </section>

          <section className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-[24px] border border-border bg-white p-5">
              <div className="text-sm font-semibold text-foreground">Target length</div>
              <div className="mt-4 grid grid-cols-3 gap-3">
                {seed.targetLengths.map((length, index) => (
                  <button
                    key={length}
                    type="button"
                    className={`rounded-[18px] border px-3 py-3 text-sm font-semibold transition ${
                      index === 1
                        ? "border-accent bg-accent-soft text-accent-strong"
                        : "border-border bg-surface-muted text-muted hover:border-accent"
                    }`}
                  >
                    {length}s
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-[24px] border border-border bg-white p-5">
              <div className="text-sm font-semibold text-foreground">Tone</div>
              <div className="mt-4 space-y-3">
                {seed.toneOptions.map((tone, index) => (
                  <div
                    key={tone}
                    className={`rounded-[18px] border px-4 py-3 text-sm ${
                      index === 0
                        ? "border-accent bg-accent-soft/70 text-accent-strong"
                        : "border-border bg-surface-muted text-muted"
                    }`}
                  >
                    {tone}
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="rounded-[24px] border border-border bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold tracking-tight">Visual style</h3>
                <p className="mt-1 text-sm text-muted">
                  Presets mirror the concept direction and make the generated short feel productized instead of generic.
                </p>
              </div>
              <div className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
                Output {short?.status ?? "draft"}
              </div>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {seed.visualStyles.map((style) => {
                const isActive = style.id === (short?.style ?? "default");

                return (
                  <button
                    key={style.id}
                    type="button"
                    className={`rounded-[22px] border p-4 text-left transition ${
                      isActive ? "border-accent bg-accent-soft/55 shadow-[0_10px_24px_rgba(15,108,141,0.12)]" : "border-border bg-surface-muted hover:border-accent"
                    }`}
                  >
                    <div className={`h-16 rounded-[16px] bg-linear-to-br ${style.accentClass}`} />
                    <div className="mt-4 text-sm font-semibold text-foreground">{style.label}</div>
                    <div className="mt-2 text-xs leading-6 text-muted">{style.description}</div>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-[24px] border border-border bg-surface-muted p-5">
              <div className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Text model</div>
              <div className="mt-2 text-sm font-medium text-foreground">{textModel}</div>
            </div>
            <div className="rounded-[24px] border border-border bg-surface-muted p-5">
              <div className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Image model</div>
              <div className="mt-2 text-sm font-medium text-foreground">{imageModel}</div>
            </div>
          </section>
        </div>

        <aside className="space-y-4">
          <div className="rounded-[28px] border border-border bg-linear-to-b from-slate-950 via-slate-900 to-slate-950 p-4 text-white shadow-[0_30px_60px_rgba(15,23,42,0.22)]">
            <div className="relative overflow-hidden rounded-[24px]">
              <div className="relative aspect-[9/16]">
                <Image
                  src={short?.previewImageUrl ?? "/ui_concept/4.png"}
                  alt={short?.title ?? "Short preview"}
                  fill
                  className="object-cover"
                  sizes="320px"
                />
                <div className="absolute inset-0 bg-linear-to-t from-slate-950 via-slate-950/12 to-transparent" />
                <div className="absolute left-4 top-4 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold backdrop-blur">
                  Preview video
                </div>
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <div className="rounded-[20px] border border-white/15 bg-slate-950/60 p-4 backdrop-blur">
                    <div className="text-2xl font-semibold leading-tight">{short?.title}</div>
                    <div className="mt-4 flex items-center justify-between text-xs text-slate-200">
                      <span>
                        0:00 / 0:{String(short?.durationSec ?? 30).padStart(2, "0")}
                      </span>
                      <span>{short?.style ?? "default"} style</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-[24px] border border-accent/25 bg-accent-soft/45 p-5">
            <div className="text-sm font-semibold text-accent-strong">Tip: shorter is clearer</div>
            <p className="mt-2 text-sm leading-7 text-muted">
              Concept references favor 15-30 second shorts for first-pass discovery, with longer variants reserved for methods-heavy papers.
            </p>
          </div>
        </aside>
      </div>
    </SurfacePanel>
  );
}
