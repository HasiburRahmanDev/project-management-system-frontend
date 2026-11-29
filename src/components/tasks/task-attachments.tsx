"use client";

import { FileText, Paperclip, Trash2, Upload } from "lucide-react";
import { useRef } from "react";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useTaskDetailMutations } from "@/hooks";
import { notify } from "@/lib/notify";
import { canDeleteAttachment } from "@/lib/permissions";
import { timeAgo } from "@/lib/utils";
import { useCurrentUser } from "@/store/auth.store";
import type { Attachment, TeamDetail } from "@/types";
import { attachmentSchema } from "@/validation";

export function TaskAttachments({
  taskId,
  attachments,
  team,
}: {
  taskId: string;
  attachments: Attachment[];
  team?: TeamDetail;
}) {
  const user = useCurrentUser();
  const input = useRef<HTMLInputElement>(null);
  const { upload, deleteAttachment } = useTaskDetailMutations(taskId);

  const onFile = (file?: File) => {
    if (!file) return;
    const check = attachmentSchema.safeParse(file);
    if (!check.success) {
      notify.error(
        "File not accepted",
        new Error(check.error.issues[0].message),
      );
      return;
    }
    upload.mutate(file);
    if (input.current) input.current.value = "";
  };

  return (
    <section aria-labelledby="files-heading" className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 id="files-heading" className="flex items-center gap-2 font-medium">
          <Paperclip className="size-4" aria-hidden /> Attachments
        </h2>
        <input
          ref={input}
          type="file"
          className="sr-only"
          id="attachment-input"
          onChange={(e) => onFile(e.target.files?.[0])}
        />
        <Button
          size="sm"
          variant="outline"
          disabled={upload.isPending}
          onClick={() => input.current?.click()}
        >
          {upload.isPending ? <Spinner /> : <Upload />} Upload
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">Up to 10 MB per file.</p>
      {attachments.length ? (
        <ul className="space-y-2">
          {attachments.map((a) => (
            <li
              key={a.id}
              className="flex items-center gap-3 rounded-2xl border p-2 pl-3 text-sm"
            >
              <FileText
                className="size-4 shrink-0 text-muted-foreground"
                aria-hidden
              />
              <a
                href={a.url}
                target="_blank"
                rel="noopener noreferrer"
                className="min-w-0 flex-1 truncate hover:underline"
              >
                {a.fileName || "Attachment"}
              </a>
              <span className="hidden text-xs text-muted-foreground sm:block">
                {timeAgo(a.createdAt)}
              </span>
              {canDeleteAttachment(user, a, team) && (
                <ConfirmDialog
                  title="Remove attachment?"
                  description={`"${a.fileName}" will be deleted.`}
                  confirmLabel="Remove"
                  onConfirm={() => deleteAttachment.mutateAsync(a.id)}
                  trigger={
                    <Button
                      size="icon-xs"
                      variant="ghost"
                      aria-label={`Remove ${a.fileName}`}
                    >
                      <Trash2 />
                    </Button>
                  }
                />
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-2xl border border-dashed p-4 text-center text-sm text-muted-foreground">
          No files attached.
        </p>
      )}
    </section>
  );
}
