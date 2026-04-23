import Link from "next/link";
import type { ReactNode } from "react";

type ListRowProps = {
  title: string;
  description?: string;
  meta?: string;
  href?: string;
  badges?: ReactNode;
  aside?: ReactNode;
  highlighted?: boolean;
};

export function ListRow({ title, description, meta, href, badges, aside, highlighted = false }: ListRowProps) {
  const content = (
    <div
      className={`rounded-2xl border p-4 transition ${
        highlighted ? "border-accent bg-accent-soft/50" : "border-border bg-surface-muted hover:bg-white"
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <div className="font-medium">{title}</div>
            {badges}
          </div>
          {meta ? <div className="mt-1 text-sm text-muted">{meta}</div> : null}
          {description ? <p className="mt-2 text-sm leading-7 text-muted">{description}</p> : null}
        </div>
        {aside ? <div className="shrink-0">{aside}</div> : null}
      </div>
    </div>
  );

  if (href) {
    return <Link href={href}>{content}</Link>;
  }

  return content;
}
