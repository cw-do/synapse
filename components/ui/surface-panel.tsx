import type { ReactNode } from "react";

type SurfacePanelProps = {
  children: ReactNode;
  className?: string;
};

export function SurfacePanel({ children, className = "" }: SurfacePanelProps) {
  return <section className={`surface-card rounded-[28px] p-6 ${className}`.trim()}>{children}</section>;
}

type PanelHeaderProps = {
  title: string;
  eyebrow?: string;
  description?: string;
  action?: ReactNode;
};

export function PanelHeader({ title, eyebrow, description, action }: PanelHeaderProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div>
        {eyebrow ? (
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-accent">{eyebrow}</p>
        ) : null}
        <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
        {description ? <p className="mt-2 text-sm leading-7 text-muted">{description}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
