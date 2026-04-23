import type { ReactNode } from "react";
import { PanelHeader, SurfacePanel } from "@/components/ui/surface-panel";

type ChartFrameProps = {
  title: string;
  description?: string;
  children: ReactNode;
};

export function ChartFrame({ title, description, children }: ChartFrameProps) {
  return (
    <SurfacePanel>
      <PanelHeader title={title} description={description} />
      <div className="mt-4 rounded-2xl border border-border bg-surface-muted p-5">{children}</div>
    </SurfacePanel>
  );
}
