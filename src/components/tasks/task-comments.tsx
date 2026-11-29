"use client";

import { Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { useAppForm } from "@/components/forms/form";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import { useTaskDetailMutations } from "@/hooks";
import { canModifyComment } from "@/lib/permissions";
import { timeAgo } from "@/lib/utils";
import { useCurrentUser } from "@/store/auth.store";
import type { Comment } from "@/types";
import { commentSchema } from "@/validation";

export function TaskComments({
  taskId,
  comments,
}: {
  taskId: string;
  comments: Comment[];
}) {
  const user = useCurrentUser();
  const { addComment } = useTaskDetailMutations(taskId);

  const form = useAppForm({
    defaultValues: { content: "" },
    validators: { onSubmit: commentSchema },
    onSubmit: async ({ value, formApi }) => {
      await addComment.mutateAsync(value.content.trim());
      formApi.reset();
    },
  });

  return (
    <section aria-labelledby="comments-heading" className="space-y-4">
      <h2 id="comments-heading" className="font-medium">
        Comments{" "}
        <span className="text-muted-foreground">({comments.length})</span>
      </h2>
      <ol className="space-y-4">
        {comments.map((c) => (
          <CommentItem
            key={c.id}
            taskId={taskId}
            comment={c}
            canModify={canModifyComment(user, c)}
          />
        ))}
      </ol>
      <form
        noValidate
        className="flex gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          form.handleSubmit().catch(() => {});
        }}
      >
        <UserAvatar user={user} className="mt-1 hidden sm:flex" />
        <div className="flex-1 space-y-2">
          <form.AppField name="content">
            {(f) => (
              <f.TextareaField
                label="Add a comment"
                placeholder="Write a comment…"
                rows={3}
              />
            )}
          </form.AppField>
          <form.AppForm>
            <form.SubmitButton size="sm">Comment</form.SubmitButton>
          </form.AppForm>
        </div>
      </form>
    </section>
  );
}

function CommentItem({
  taskId,
  comment,
  canModify,
}: {
  taskId: string;
  comment: Comment;
  canModify: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const { editComment, deleteComment } = useTaskDetailMutations(taskId);
  const form = useAppForm({
    defaultValues: { content: comment.content },
    validators: { onSubmit: commentSchema },
    onSubmit: async ({ value }) => {
      await editComment.mutateAsync({
        id: comment.id,
        content: value.content.trim(),
      });
      setEditing(false);
    },
  });
  const edited = comment.updatedAt !== comment.createdAt;

  return (
    <li className="flex gap-3">
      <UserAvatar user={comment.user} />
      <div className="min-w-0 flex-1 rounded-2xl bg-muted/60 p-3">
        <div className="flex items-center gap-2 text-sm">
          <span className="font-medium">{comment.user.name}</span>
          <time
            dateTime={comment.createdAt}
            className="text-xs text-muted-foreground"
          >
            {timeAgo(comment.createdAt)}
            {edited && " · edited"}
          </time>
          {canModify && !editing && (
            <span className="ml-auto flex">
              <Button
                size="icon-xs"
                variant="ghost"
                aria-label="Edit comment"
                onClick={() => setEditing(true)}
              >
                <Pencil />
              </Button>
              <ConfirmDialog
                title="Delete comment?"
                description="This can't be undone."
                onConfirm={() => deleteComment.mutateAsync(comment.id)}
                trigger={
                  <Button
                    size="icon-xs"
                    variant="ghost"
                    aria-label="Delete comment"
                  >
                    <Trash2 />
                  </Button>
                }
              />
            </span>
          )}
        </div>
        {editing ? (
          <form
            noValidate
            className="mt-2 space-y-2"
            onSubmit={(e) => {
              e.preventDefault();
              form.handleSubmit().catch(() => {});
            }}
          >
            <form.AppField name="content">
              {(f) => <f.TextareaField label="Edit comment" rows={3} />}
            </form.AppField>
            <div className="flex gap-2">
              <form.AppForm>
                <form.SubmitButton size="sm">Save</form.SubmitButton>
              </form.AppForm>
              <Button
                size="sm"
                variant="ghost"
                type="button"
                onClick={() => setEditing(false)}
              >
                Cancel
              </Button>
            </div>
          </form>
        ) : (
          <p className="mt-1 text-sm whitespace-pre-wrap break-words">
            {comment.content}
          </p>
        )}
      </div>
    </li>
  );
}
