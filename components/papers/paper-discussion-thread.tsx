import Image from "next/image";
import { MoreHorizontal, ThumbsDown, ThumbsUp } from "lucide-react";
import { deleteCommentAction, reactToCommentAction, reportCommentAction, updateCommentAction } from "@/app/papers/actions";
import { PaperCommentComposer } from "@/components/papers/paper-comment-composer";
import { Chip } from "@/components/ui/chip";
import type { Comment } from "@/lib/data/types";

type PaperDiscussionThreadProps = {
  comments: Comment[];
  currentUser?: {
    id: string;
    role: string;
  } | null;
  paperSlug: string;
};

export function PaperDiscussionThread({ comments, currentUser, paperSlug }: PaperDiscussionThreadProps) {
  const topLevelComments = comments.filter((comment) => !comment.replyToId);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-semibold tracking-tight">Community Discussion</h3>
        <div className="rounded-full border border-border bg-surface-muted px-3 py-1.5 text-xs font-semibold text-muted">
          {comments.length} total comments
        </div>
      </div>

      <div className="mt-4 space-y-4">
        {topLevelComments.map((comment) => {
          const replies = comments.filter((candidate) => candidate.replyToId === comment.id);

          return (
            <div key={comment.id} className="space-y-3">
              <DiscussionCard comment={comment} nested={false} currentUser={currentUser} paperSlug={paperSlug} />
              {replies.map((reply) => (
                <div key={reply.id} className="pl-4 sm:pl-10">
                  <DiscussionCard comment={reply} nested currentUser={currentUser} paperSlug={paperSlug} />
                </div>
              ))}
              {currentUser ? (
                <div className="pl-4 sm:pl-10">
                  <PaperCommentComposer paperSlug={paperSlug} parentCommentId={comment.id} submitLabel="Reply" compact />
                </div>
              ) : null}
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
  currentUser?: {
    id: string;
    role: string;
  } | null;
  paperSlug: string;
};

function DiscussionCard({ comment, nested, currentUser, paperSlug }: DiscussionCardProps) {
  const canManage = currentUser && (currentUser.id === comment.authorUserId || currentUser.role === "moderator" || currentUser.role === "admin");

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
            {comment.status === "removed" ? <Chip size="sm">Removed</Chip> : null}
          </div>

          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted">
            <span>{comment.authorAffiliation}</span>
            <span>/</span>
            <span>{comment.createdAtLabel}</span>
          </div>

          <p className="mt-3 text-sm leading-7 text-muted">{comment.body}</p>

          <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-muted">
            <form action={reactToCommentAction}>
              <input type="hidden" name="commentId" value={comment.id} />
              <input type="hidden" name="paperSlug" value={paperSlug} />
              <input type="hidden" name="reactionType" value="like" />
              <button
                type="submit"
                className={`inline-flex items-center gap-1.5 rounded-full border bg-white px-3 py-1.5 font-medium transition hover:border-accent hover:text-accent ${
                  comment.likedByCurrentUser ? "border-accent text-accent" : "border-border"
                }`}
              >
                <ThumbsUp className="h-3.5 w-3.5" />
                {comment.likes}
              </button>
            </form>
            <form action={reactToCommentAction}>
              <input type="hidden" name="commentId" value={comment.id} />
              <input type="hidden" name="paperSlug" value={paperSlug} />
              <input type="hidden" name="reactionType" value="dislike" />
              <button
                type="submit"
                className={`inline-flex items-center gap-1.5 rounded-full border bg-white px-3 py-1.5 font-medium transition hover:border-accent hover:text-accent ${
                  comment.dislikedByCurrentUser ? "border-accent text-accent" : "border-border"
                }`}
              >
                <ThumbsDown className="h-3.5 w-3.5" />
                {comment.dislikes}
              </button>
            </form>
            <span>{comment.replies} replies</span>
            <form action={reportCommentAction}>
              <input type="hidden" name="commentId" value={comment.id} />
              <input type="hidden" name="paperSlug" value={paperSlug} />
              <button type="submit" className="inline-flex items-center gap-1 text-muted transition hover:text-accent">
                <MoreHorizontal className="h-4 w-4" />
                Report
              </button>
            </form>
          </div>

          {canManage ? (
            <div className="mt-4 space-y-3">
              <form action={updateCommentAction} className="rounded-[18px] border border-border bg-white p-3">
                <input type="hidden" name="commentId" value={comment.id} />
                <input type="hidden" name="paperSlug" value={paperSlug} />
                <textarea name="body" defaultValue={comment.status === "removed" ? "" : comment.body} rows={3} className="w-full rounded-[14px] border border-border bg-surface px-3 py-2.5 text-sm leading-7" />
                <div className="mt-3 flex flex-wrap gap-3">
                  <button type="submit" className="rounded-[16px] border border-border bg-white px-3 py-2 text-xs font-semibold">
                    Save edit
                  </button>
                  <button formAction={deleteCommentAction} type="submit" className="rounded-[16px] border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                    Remove comment
                  </button>
                </div>
              </form>
            </div>
          ) : null}
        </div>
      </div>
    </article>
  );
}
