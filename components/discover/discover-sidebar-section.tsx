import type { ReactNode } from "react";

type DiscoverSidebarSectionProps = {
  title: string;
  subtitle?: string;
  children: ReactNode;
};

export function DiscoverSidebarSection({
  title,
  subtitle,
  children,
}: DiscoverSidebarSectionProps) {
  return (
    <section className="surface-card rounded-[28px] p-6">
      <div className="border-b border-border pb-4">
        <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
        {subtitle ? <p className="mt-2 text-sm leading-6 text-muted">{subtitle}</p> : null}
      </div>
      <div className="mt-4 space-y-3">{children}</div>
    </section>
  );
}
