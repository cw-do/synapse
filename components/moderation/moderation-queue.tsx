import { updateModerationCaseAction } from "@/app/admin/moderation/actions";
import { Chip } from "@/components/ui/chip";
import { ListRow } from "@/components/ui/list-row";
import { SimpleTable } from "@/components/ui/simple-table";
import { PanelHeader, SurfacePanel } from "@/components/ui/surface-panel";
import type { ModerationCase } from "@/lib/data/types";

type ModerationQueueProps = {
  cases: ModerationCase[];
  selectedCaseId?: string;
};

const severityToneMap = {
  low: "teal",
  medium: "default",
  high: "accent",
} as const;

const actions = ["Approve", "Request Revision", "Remove", "Escalate"];

export function ModerationQueue({ cases, selectedCaseId }: ModerationQueueProps) {
  return (
    <SurfacePanel>
      <PanelHeader title="Main Queue" />
      <div className="mt-4">
        <SimpleTable
          columns={[
            { key: "content", label: "Content" },
            { key: "severity", label: "Severity" },
            { key: "status", label: "Status" },
            { key: "age", label: "Age" },
          ]}
          rows={cases.map((item) => ({
            id: item.id,
            cells: {
              content: (
                <div>
                  <a href={`/admin/moderation?case=${item.id}`} className={`font-medium ${selectedCaseId === item.id ? "text-accent" : "text-foreground"}`}>
                    {item.contentTitle}
                  </a>
                  <div className="mt-1 text-xs text-muted">
                    {item.contentType} / {item.contentOwner} / {item.reasonCategory}
                  </div>
                </div>
              ),
              severity: (
                <Chip tone={severityToneMap[item.severity]} active size="sm">
                  {item.severity}
                </Chip>
              ),
              status: item.status,
              age: item.ageLabel,
            },
          }))}
        />
      </div>
      <div className="mt-6 space-y-4">
        {cases.map((item) => (
          <ListRow
            key={item.id}
            title={item.reasonDetail}
            meta={`Source: ${item.source} / Reports: ${item.reportCount} / Status: ${item.status}`}
            aside={
              <div className="flex flex-wrap gap-2">
                {actions.map((action) => (
                  <form key={action} action={updateModerationCaseAction}>
                    <input type="hidden" name="caseId" value={item.id} />
                    <input type="hidden" name="actionType" value={action.toLowerCase().replaceAll(" ", "_")} />
                    <button
                      type="submit"
                      className="rounded-full border border-border-strong bg-white px-3 py-2 text-xs font-semibold text-foreground transition hover:border-accent hover:text-accent"
                    >
                      {action}
                    </button>
                  </form>
                ))}
                <a
                  href={`/admin/moderation?case=${item.id}`}
                  className="rounded-full border border-border-strong bg-white px-3 py-2 text-xs font-semibold text-foreground transition hover:border-accent hover:text-accent"
                >
                  Review
                </a>
              </div>
            }
          />
        ))}
      </div>
    </SurfacePanel>
  );
}
