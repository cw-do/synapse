import { Chip } from "@/components/ui/chip";
import { PanelHeader, SurfacePanel } from "@/components/ui/surface-panel";
import type { UploadStudioSeed } from "@/lib/data/types";

type UploadSidebarProps = {
  seed: UploadStudioSeed;
};

export function UploadSidebar({ seed }: UploadSidebarProps) {
  return (
    <aside className="space-y-5">
      <SurfacePanel>
        <PanelHeader title="Readiness checklist" />
        <div className="mt-4 rounded-[22px] border border-border bg-surface-muted p-4">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-accent/20 border-t-accent bg-white text-lg font-semibold text-accent">
              90%
            </div>
            <div>
              <div className="text-base font-semibold tracking-tight">Almost ready</div>
              <div className="mt-1 text-sm text-muted">Complete the remaining review items before publishing.</div>
            </div>
          </div>
        </div>
        <div className="mt-4 space-y-3">
          {seed.readinessChecklist.map((item, index) => (
            <div key={item} className="flex items-center justify-between rounded-[18px] border border-border bg-surface-muted px-4 py-3 text-sm">
              <span className="font-medium text-foreground">{item}</span>
              <span className={`text-xs font-semibold ${index < 3 ? "text-teal" : "text-muted"}`}>
                {index < 3 ? "Done" : index === 3 ? "Selected" : "Review"}
              </span>
            </div>
          ))}
        </div>
      </SurfacePanel>

      <SurfacePanel>
        <PanelHeader title="Visibility & access" />
        <div className="mt-4 space-y-3">
          {seed.visibilityOptions.map((item, index) => (
            <div
              key={item.label}
              className={`rounded-[20px] border px-4 py-4 ${
                index === 1 ? "border-accent bg-accent-soft/55" : "border-border bg-surface-muted"
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="text-sm font-semibold text-foreground">{item.label}</div>
                <div
                  className={`h-4 w-4 rounded-full border ${
                    index === 1 ? "border-accent bg-accent" : "border-border-strong bg-white"
                  }`}
                />
              </div>
              <div className="mt-2 text-sm leading-6 text-muted">{item.description}</div>
            </div>
          ))}
        </div>
      </SurfacePanel>

      <SurfacePanel>
        <PanelHeader title="Categories" />
        <div className="mt-4 flex flex-wrap gap-2">
          {seed.categories.map((item) => (
            <Chip key={item}>{item}</Chip>
          ))}
        </div>
      </SurfacePanel>

      <button
        type="button"
        className="w-full rounded-[24px] bg-accent px-5 py-4 text-sm font-semibold text-white shadow-[0_16px_28px_rgba(15,108,141,0.2)] transition hover:bg-accent-strong"
      >
        Publish Short
      </button>
      <button
        type="button"
        className="w-full rounded-[24px] border border-border bg-white px-5 py-4 text-sm font-semibold text-muted transition hover:border-accent hover:text-accent"
      >
        Schedule for later
      </button>
    </aside>
  );
}
