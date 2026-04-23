type UploadStepperProps = {
  steps: string[];
  activeIndex: number;
};

export function UploadStepper({ steps, activeIndex }: UploadStepperProps) {
  return (
    <div className="grid gap-3 lg:grid-cols-5">
      {steps.map((step, index) => {
        const isActive = index === activeIndex;
        const isComplete = index < activeIndex;

        return (
          <div key={step} className="flex items-center gap-3 rounded-[22px] border border-border bg-white/72 px-4 py-3">
            <div
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm font-semibold ${
                isActive
                  ? "border-accent bg-accent text-white"
                  : isComplete
                    ? "border-teal bg-teal text-white"
                    : "border-border bg-surface-muted text-muted"
              }`}
            >
              {index + 1}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
                {isComplete ? "Complete" : isActive ? "Current" : "Upcoming"}
              </div>
              <div className={`truncate text-sm font-medium ${isActive ? "text-foreground" : "text-muted"}`}>{step}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
