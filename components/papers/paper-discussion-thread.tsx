import Image from "next/image";
import { MessageSquareMore, MoreHorizontal, ThumbsDown, ThumbsUp } from "lucide-react";
import { Chip } from "@/components/ui/chip";
import type { Comment } from "@/lib/data/types";

type PaperDiscussionThreadProps = {
  comments: Comment[];
};

export function PaperDiscussionThread({ comments }: PaperDiscussionThreadProps) {
  const topLevelComments = comments.filter((comment) => !comment.replyToId);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-semibold tracking-tight">Community Discussion</h3>
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="rounded-full border border-border px-3 py-1.5 text-xs font-semibold text-muted transition hover:border-accent hover:text-accent"
          >
            Subscribe
          </button>
          <div className="rounded-full border border-border bg-surface-muted px-3 py-1.5 text-xs font-semibold text-muted">
            Top
          </div>
        </div>
      </div>

      <div className="mt-4 space-y-4">
        {topLevelComments.map((comment) => {
          const replies = comments.filter((candidate) => candidate.replyToId === comment.id);

          return (
            <div key={comment.id} className="space-y-3">
              <DiscussionCard comment={comment} nested={false} />
              {replies.map((reply) => (
                <div key={reply.id} className="pl-4 sm:pl-10">
                  <DiscussionCard comment={reply} nested />
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}

type DiscussionCardProps = {
  comment: Comment;
  nested: boolean;
};

function DiscussionCard({ comment, nested }: DiscussionCardProps) {
  return (
    <article
      className={`rounded-[24px] border p-4 ${
        comment.highlighted
          ? "border-amber-200 bg-amber-50/65"
          : nested
            ? "border-border bg-white"
            : "border-border bg-surface-muted"
      }`}
    >
      <div className="flex items-start gap-4">
        <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full border border-border bg-white">
          <Image src={comment.avatarUrl} alt={comment.authorName} fill className="object-cover" sizes="44px" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium text-foreground">{comment.authorName}</span>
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
            {comment.highlighted ? (
              <Chip size="sm">Highlighted Critique</Chip>
            ) : null}
          </div>

          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted">
            <span>{comment.authorAffiliation}</span>
            <span>•</span>
            <span>{comment.createdAtLabel}</span>
          </div>

          <p className="mt-3 text-sm leading-7 text-muted">{comment.body}</p>

          <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-muted">
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-3 py-1.5 font-medium transition hover:border-accent hover:text-accent"
            >
              <ThumbsUp className="h-3.5 w-3.5" />
              {comment.likes}
            </button>
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-3 py-1.5 font-medium transition hover:border-accent hover:text-accent"
            >
              <ThumbsDown className="h-3.5 w-3.5" />
              {comment.dislikes}
            </button>
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-3 py-1.5 font-medium transition hover:border-accent hover:text-accent"
            >
              <MessageSquareMore className="h-3.5 w-3.5" />
              Reply
            </button>
            <span>{comment.replies} replies</span>
            <button type="button" className="inline-flex items-center gap-1 text-muted transition hover:text-accent">
              <MoreHorizontal className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
