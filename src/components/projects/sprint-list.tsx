"use client";

import { ArrowRight, CalendarRange, Pencil, Trash2 } from "lucide-react";
import { ListSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { Allowed } from "@/components/shared/can";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState, QueryError } from "@/components/shared/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useSprintMutations, useSprints } from "@/hooks";
import { formatDate } from "@/lib/utils";
import type { Sprint } from "@/types";
import { SprintFormDialog } from "./sprint-form";

function sprintState(s: Sprint) {
  const now = Date.now();
  const start = s.startDate ? new Date(s.startDate).getTime() : null;
  const end = s.endDate ? new Date(s.endDate).getTime() : null;
  if (end && end < now)
    return { label: "Completed", variant: "secondary" as const };
  if (start && start > now)
    return { label: "Upcoming", variant: "outline" as const };
  if (start) return { label: "Active", variant: "default" as const };
  return { label: "Unscheduled", variant: "outline" as const };
}

export function SprintList({
  projectId,
  canManage,
  onOpen,
}: {
  projectId: string;
  canManage: boolean;
  onOpen: (id: string) => void;
}) {
  const { data, isPending, error, refetch } = useSprints(projectId);
  const { remove } = useSprintMutations(projectId);

  if (isPending) return <ListSkeleton rows={3} />;
  if (error) return <QueryError error={error} onRetry={refetch} />;

  return (
    <div className="space-y-4">
      <Allowed when={canManage}>
        <div className="flex justify-end">
          <SprintFormDialog projectId={projectId} />
        </div>
      </Allowed>
      {!data.length ? (
        <EmptyState
          icon={CalendarRange}
          title="No sprints"
          description={
            canManage
              ? "Plan a time-boxed sprint to group tasks."
              : "Team leads can plan sprints for this project."
          }
        />
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {data.map((s) => {
            const state = sprintState(s);
            return (
              <li
                key={s.id}
                className="flex flex-col gap-3 rounded-3xl border bg-card p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{s.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(s.startDate)} → {formatDate(s.endDate)} ·{" "}
                      {s._count?.tasks ?? 0} tasks
                    </p>
                  </div>
                  <Badge variant={state.variant}>{state.label}</Badge>
                </div>
                {s.goal && (
                  <p className="line-clamp-2 text-sm text-muted-foreground">
                    {s.goal}
                  </p>
                )}
                <div className="mt-auto flex items-center gap-1">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => onOpen(s.id)}
                  >
                    View tasks <ArrowRight />
                  </Button>
                  <Allowed when={canManage}>
                    <span className="ml-auto flex gap-1">
                      <SprintFormDialog
                        projectId={projectId}
                        sprint={s}
                        trigger={
                          <Button
                            size="icon-sm"
                            variant="ghost"
                            aria-label={`Edit ${s.name}`}
                          >
                            <Pencil />
                          </Button>
                        }
                      />
                      <ConfirmDialog
                        title={`Delete ${s.name}?`}
                        description="Tasks in this sprint will move back to the backlog."
                        onConfirm={() => remove.mutateAsync(s.id)}
                        trigger={
                          <Button
                            size="icon-sm"
                            variant="ghost"
                            aria-label={`Delete ${s.name}`}
                          >
                            <Trash2 />
                          </Button>
                        }
                      />
                    </span>
                  </Allowed>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
