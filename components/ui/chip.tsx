type ChipProps = {
  children: string;
  active?: boolean;
  tone?: "default" | "accent" | "teal";
  size?: "sm" | "md";
};

export function Chip({ children, active = false, tone = "default", size = "md" }: ChipProps) {
  const sizeClass = size === "sm" ? "px-3 py-1 text-xs" : "px-4 py-2 text-sm";

  const toneClass = active
    ? tone === "teal"
      ? "bg-teal text-white"
      : "bg-accent text-white"
    : "border border-border bg-surface-muted text-muted";

  return <span className={`rounded-full font-medium ${sizeClass} ${toneClass}`}>{children}</span>;
}
