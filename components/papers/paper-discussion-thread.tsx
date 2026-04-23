import Image from "next/image";
import { Chip } from "@/components/ui/chip";
import type { Comment } from "@/lib/data/types";

type PaperDiscussionThreadProps = {
  comments: Comment[];
};

export function PaperDiscussionThread({ comments }: PaperDiscussionThreadProps) {
  return (
    <div>
      <h3 className="text-lg font-semibold tracking-tight">Threaded Discussion</h3>
      <div className="mt-4 space-y-4">
        {comments.map((comment) => (
          <article
            key={comment.id}
            className={`rounded-[24px] border p-4 ${
              comment.highlighted ? "border-accent bg-accent-soft/40" : "border-border bg-surface-muted"
            }`}
          >
            <div className="flex items-start gap-4">
              <div className="relative h-11 w-11 overflow-hidden rounded-full border border-border bg-white">
                <Image
                  src={comment.avatarUrl}
                  alt={comment.authorName}
                  fill
                  className="object-cover"
                  sizes="44px"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium">{comment.authorName}</span>
                  <span className="text-sm text-muted">{comment.authorRoleLabel}</span>
                  {comment.expertBadge ? (
                    <Chip tone="teal" active size="sm">
                      Expert
                    </Chip>
                  ) : null}
                  {comment.authorResponse ? (
                    <Chip active size="sm">
                      Author Response
                    </Chip>
                  ) : null}
                </div>
                <div className="mt-1 text-xs text-muted">
                  {comment.authorAffiliation} · {comment.createdAtLabel}
                </div>
                <p className="mt-3 text-sm leading-7 text-muted">{comment.body}</p>
                <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted">
                  <span>{comment.likes} likes</span>
                  <span>{comment.replies} replies</span>
                  {comment.replyToId ? <span>Reply in thread</span> : <span>Top-level critique</span>}
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
