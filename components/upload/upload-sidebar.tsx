import { Chip } from "@/components/ui/chip";
import { ListRow } from "@/components/ui/list-row";
import { PanelHeader, SurfacePanel } from "@/components/ui/surface-panel";
import type { UploadStudioSeed } from "@/lib/data/types";

type UploadSidebarProps = {
  seed: UploadStudioSeed;
};

export function UploadSidebar({ seed }: UploadSidebarProps) {
  return (
    <aside className="space-y-5">
      <SurfacePanel>
        <PanelHeader title="Readiness Checklist" />
        <div className="mt-4 space-y-3">
          {seed.readinessChecklist.map((item) => (
            <ListRow key={item} title={item} />
          ))}
        </div>
      </SurfacePanel>

      <SurfacePanel>
        <PanelHeader title="Visibility & Access" />
        <div className="mt-4 space-y-3">
          {seed.visibilityOptions.map((item, index) => (
            <ListRow key={item} title={item} highlighted={index === 0} />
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

      <button type="button" className="w-full rounded-[24px] bg-accent px-5 py-4 text-sm font-semibold text-white">
        Publish
      </button>
    </aside>
  );
}
