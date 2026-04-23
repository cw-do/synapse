import { Chip } from "@/components/ui/chip";

type UploadStepperProps = {
  steps: string[];
  activeIndex: number;
};

export function UploadStepper({ steps, activeIndex }: UploadStepperProps) {
  return (
    <div className="space-y-4">
        <div className="flex flex-wrap gap-3">
        {steps.map((step, index) => (
          <Chip key={step} active={index === activeIndex}>
            {`${index + 1}. ${step}`}
          </Chip>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-5">
        {steps.map((step, index) => (
          <div
            key={step}
            className={`rounded-[20px] border px-4 py-3 text-sm ${
              index === activeIndex
                ? "border-accent bg-accent-soft text-accent-strong"
                : "border-border bg-surface-muted text-muted"
            }`}
          >
            <div className="font-semibold">Step {index + 1}</div>
            <div className="mt-1">{step}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
