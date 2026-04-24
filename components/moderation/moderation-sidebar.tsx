import { updateModerationCaseAction } from "@/app/admin/moderation/actions";
import { Chip } from "@/components/ui/chip";
import { ListRow } from "@/components/ui/list-row";
import { PanelHeader, SurfacePanel } from "@/components/ui/surface-panel";
import type { ModerationCase, ModerationSupportSeed } from "@/lib/data/types";

type ModerationSidebarProps = {
  selectedCase: ModerationCase | undefined;
  support: ModerationSupportSeed;
  auditTrail?: Array<{
    actionType: string;
    note: string | null;
    createdAtLabel: string;
    nextStatus: string;
  }>;
};

export function ModerationSidebar({ selectedCase, support, auditTrail = [] }: ModerationSidebarProps) {
  return (
    <aside className="space-y-5">
      <SurfacePanel>
        <PanelHeader title="Admin Actions" />
        <div className="mt-4 space-y-3">
          {[
            ["Assign reviewer", "Route the selected case to a named moderator."],
            ["Hold publication", "Freeze visibility while the review is in progress."],
            ["Export evidence", "Bundle source notes and moderation context for escalation."],
          ].map(([title, meta]) => (
            <ListRow key={title} title={title} meta={meta} />
          ))}
        </div>
      </SurfacePanel>

      <SurfacePanel>
        <PanelHeader title="Policy & Guidelines" />
        <div className="mt-4 space-y-3">
          {support.policyGuidelines.map((item) => (
            <ListRow key={item} title={item} />
          ))}
        </div>
      </SurfacePanel>

      <SurfacePanel>
        <PanelHeader title="Reviewer Checklist" />
        <div className="mt-4 space-y-3">
          {support.reviewerChecklist.map((item) => (
            <ListRow key={item} title={item} />
          ))}
        </div>
      </SurfacePanel>

      <SurfacePanel>
        <PanelHeader title="Selected Case" />
        {selectedCase ? (
          <div className="mt-4 space-y-4">
            <div>
              <p className="text-lg font-semibold text-foreground">{selectedCase.contentTitle}</p>
              <p className="mt-2 text-sm leading-6 text-muted">{selectedCase.reasonDetail}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Chip active tone="accent" size="sm">
                {selectedCase.severity}
              </Chip>
              <Chip size="sm">{selectedCase.status}</Chip>
              <Chip size="sm">{selectedCase.reasonCategory}</Chip>
            </div>
            <div className="space-y-3 rounded-[24px] border border-border bg-surface-muted px-4 py-4 text-sm text-muted">
              <div>
                <span className="font-semibold text-foreground">Owner:</span> {selectedCase.contentOwner}
              </div>
              <div>
                <span className="font-semibold text-foreground">Source:</span> {selectedCase.source}
              </div>
              <div>
                <span className="font-semibold text-foreground">Reports:</span> {selectedCase.reportCount}
              </div>
              <div>
                <span className="font-semibold text-foreground">Age:</span> {selectedCase.ageLabel}
              </div>
              <div>
                <span className="font-semibold text-foreground">DOI:</span> {selectedCase.doi ?? "Not available"}
              </div>
            </div>
            <p className="text-sm leading-7 text-muted">{selectedCase.notes}</p>
            <form action={updateModerationCaseAction} className="space-y-3 rounded-[22px] border border-border bg-white p-4">
              <input type="hidden" name="caseId" value={selectedCase.id} />
              <textarea
                name="note"
                rows={3}
                defaultValue={selectedCase.notes}
                className="w-full rounded-[16px] border border-border bg-surface px-4 py-3 text-sm leading-7"
                placeholder="Add reviewer note"
              />
              <div className="flex flex-wrap gap-2">
                {[
                  ["escalate", "Escalate review"],
                  ["request_revision", "Request revision"],
                  ["remove", "Remove content"],
                  ["resolve", "Resolve case"],
                ].map(([value, label]) => (
                  <button
                    key={value}
                    type="submit"
                    name="actionType"
                    value={value}
                    className={value === "escalate" ? "rounded-full bg-accent px-4 py-2 text-sm font-semibold text-white" : "rounded-full border border-border-strong bg-white px-4 py-2 text-sm font-semibold text-foreground"}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </form>
            <div className="rounded-[22px] border border-border bg-white p-4">
              <div className="text-sm font-semibold text-foreground">Audit trail</div>
              <div className="mt-3 space-y-3">
                {auditTrail.length ? (
                  auditTrail.map((item) => (
                    <ListRow
                      key={`${item.actionType}-${item.createdAtLabel}-${item.nextStatus}`}
                      title={item.actionType}
                      meta={`${item.createdAtLabel} / ${item.nextStatus}`}
                      description={item.note ?? undefined}
                    />
                  ))
                ) : (
                  <p className="text-sm leading-7 text-muted">No moderator actions have been recorded yet.</p>
                )}
              </div>
            </div>
          </div>
        ) : (
          <p className="mt-4 text-sm leading-7 text-muted">No moderation case is selected.</p>
        )}
      </SurfacePanel>
    </aside>
  );
}
