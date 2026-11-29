"use client";

import { Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { PageSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { PriorityBadge } from "@/components/shared/badges";
import { Allowed } from "@/components/shared/can";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { PageHeader } from "@/components/shared/page-header";
import { QueryError } from "@/components/shared/states";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useProject, useTask, useTaskMutations, useTeam } from "@/hooks";
import { canDeleteTask } from "@/lib/permissions";
import { formatDate, humanize, timeAgo } from "@/lib/utils";
import { useCurrentUser } from "@/store/auth.store";
import { TASK_STATUSES, type TaskStatus } from "@/types";
import { TaskAttachments } from "./task-attachments";
import { TaskComments } from "./task-comments";
import { TaskFormDialog } from "./task-form";

const statusItems = TASK_STATUSES.map((s) => ({
  label: humanize(s),
  value: s,
}));

export function TaskDetailView({ id }: { id: string }) {
  const router = useRouter();
  const user = useCurrentUser();
  const task = useTask(id);
  const projectId = task.data?.projectId;
  const team = useTeam(task.data?.project.teamId);
  const project = useProject(projectId);
  const { updateStatus, remove } = useTaskMutations(projectId);

  if (task.isPending) return <PageSkeleton />;
  if (task.error)
    return <QueryError error={task.error} onRetry={task.refetch} />;

  const t = task.data;
  const members = team.data?.members ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={
          <span className="flex flex-wrap items-center gap-1">
            <Link
              href={`/dashboard/projects/${t.project.id}`}
              className="hover:underline"
            >
              {t.project.name}
            </Link>
            {t.sprint && <span>· {t.sprint.name}</span>}
          </span>
        }
        title={t.title}
        actions={
          <>
            {project.data && (
              <TaskFormDialog
                projectId={t.projectId}
                task={t}
                sprints={project.data.sprints}
                members={members}
                trigger={
                  <Button variant="outline">
                    <Pencil /> Edit
                  </Button>
                }
              />
            )}
            {/* Reporter, team lead, org owner or platform admin (task.service deleteTask) */}
            <Allowed when={canDeleteTask(user, t, team.data)}>
              <ConfirmDialog
                title="Delete this task?"
                description="Comments, attachments and history will be deleted too."
                onConfirm={async () => {
                  await remove.mutateAsync(t.id);
                  router.replace(`/dashboard/projects/${t.projectId}`);
                }}
                trigger={
                  <Button
                    variant="destructive"
                    size="icon"
                    aria-label="Delete task"
                  >
                    <Trash2 />
                  </Button>
                }
              />
            </Allowed>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          <Card>
            <CardContent>
              <h2 className="mb-2 text-sm font-medium text-muted-foreground">
                Description
              </h2>
              <p className="text-sm whitespace-pre-wrap">
                {t.description || "No description provided."}
              </p>
            </CardContent>
          </Card>
          <TaskComments taskId={t.id} comments={t.comments} />
        </div>

        <aside className="space-y-6">
          <Card>
            <CardContent>
              <dl className="space-y-4 text-sm">
                <Row label="Status">
                  <Select
                    items={statusItems}
                    value={t.status}
                    onValueChange={(v) =>
                      v &&
                      v !== t.status &&
                      updateStatus.mutate({ id: t.id, status: v as TaskStatus })
                    }
                  >
                    <SelectTrigger size="sm" aria-label="Task status">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {statusItems.map((s) => (
                        <SelectItem key={s.value} value={s.value}>
                          {s.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Row>
                <Row label="Priority">
                  <PriorityBadge priority={t.priority} />
                </Row>
                <Row label="Assignee">
                  <Person user={t.assignee} empty="Unassigned" />
                </Row>
                <Row label="Reporter">
                  <Person user={t.reporter} empty="—" />
                </Row>
                <Row label="Due date">{formatDate(t.dueDate)}</Row>
                <Row label="Created">{formatDate(t.createdAt)}</Row>
              </dl>
            </CardContent>
          </Card>

          <TaskAttachments
            taskId={t.id}
            attachments={t.attachments}
            team={team.data}
          />

          <section aria-labelledby="history-heading" className="space-y-3">
            <h2 id="history-heading" className="font-medium">
              History
            </h2>
            <ol className="space-y-3 border-l pl-4">
              {t.activities.map((a) => (
                <li key={a.id} className="relative text-sm">
                  <span
                    className="absolute top-1.5 -left-[21px] size-2.5 rounded-full border-2 border-background bg-primary"
                    aria-hidden
                  />
                  <span className="font-medium">
                    {a.user?.name ?? "Someone"}
                  </span>{" "}
                  <span className="text-muted-foreground">{a.action}</span>
                  <time
                    dateTime={a.createdAt}
                    className="block text-xs text-muted-foreground"
                  >
                    {timeAgo(a.createdAt)}
                  </time>
                </li>
              ))}
            </ol>
          </section>
        </aside>
      </div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0 text-right">{children}</dd>
    </div>
  );
}

function Person({
  user,
  empty,
}: {
  user?: { name: string; imageUrl: string } | null;
  empty: string;
}) {
  if (!user) return <span className="text-muted-foreground">{empty}</span>;
  return (
    <span className="flex items-center justify-end gap-2">
      <UserAvatar user={user} className="size-6" />
      <span className="truncate">{user.name}</span>
    </span>
  );
}
