import { createCommentAction } from "@/app/papers/actions";

type PaperCommentComposerProps = {
  paperSlug: string;
  parentCommentId?: string;
  submitLabel?: string;
  compact?: boolean;
};

export function PaperCommentComposer({
  paperSlug,
  parentCommentId,
  submitLabel = "Post comment",
  compact = false,
}: PaperCommentComposerProps) {
  return (
    <form action={createCommentAction} className={`rounded-[24px] border border-border bg-surface-muted ${compact ? "p-3" : "p-4"}`}>
      {!compact ? (
        <>
          <div className="text-sm font-semibold text-foreground">Add to the discussion</div>
          <p className="mt-1 text-sm text-muted">
            Leave a critique, clarification, or author response. Sign-in is required for posting.
          </p>
        </>
      ) : null}
      <input type="hidden" name="paperSlug" value={paperSlug} />
      {parentCommentId ? <input type="hidden" name="parentCommentId" value={parentCommentId} /> : null}
      <textarea
        name="body"
        rows={compact ? 3 : 4}
        placeholder={compact ? "Write a reply..." : "What should other researchers know about this paper?"}
        className="mt-4 w-full rounded-[18px] border border-border bg-white px-4 py-3 text-sm leading-7 outline-none transition focus:border-accent"
      />
      <div className="mt-4 flex justify-end">
        <button type="submit" className="rounded-[20px] bg-accent px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-accent-strong">
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
