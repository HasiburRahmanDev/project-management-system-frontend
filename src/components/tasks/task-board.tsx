"use client";

import {
  CalendarDays,
  MessageSquare,
  MoreHorizontal,
  Paperclip,
} from "lucide-react";
import Link from "next/link";
import { type DragEvent, useState } from "react";
import { PriorityBadge, STATUS_TONE } from "@/components/shared/badges";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn, formatDate, humanize } from "@/lib/utils";
import { TASK_STATUSES, type Task, type TaskStatus } from "@/types";

const columnDot: Record<string, string> = {
  gray: "bg-muted-foreground/50",
  blue: "bg-sky-500",
  violet: "bg-violet-500",
  green: "bg-emerald-500",
};

/**
 * Kanban board. Pointer users drag cards between columns (HTML5 DnD);
 * keyboard and touch users use the "Move to" menu on each card. Status
 * changes are optimistic (see useTaskMutations().updateStatus).
 */
export function TaskBoard({
  tasks,
  onMove,
}: {
  tasks: Task[];
  onMove: (task: Task, status: TaskStatus) => void;
}) {
  const [dragOver, setDragOver] = useState<TaskStatus | null>(null);

  const onDrop = (e: DragEvent, status: TaskStatus) => {
    e.preventDefault();
    setDragOver(null);
    const task = tasks.find(
      (t) => t.id === e.dataTransfer.getData("text/task-id"),
    );
    if (task && task.status !== status) onMove(task, status);
  };

  return (
    <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0 lg:grid lg:grid-cols-4 lg:overflow-visible">
      {TASK_STATUSES.map((status) => {
        const column = tasks.filter((t) => t.status === status);
        return (
          <section
            key={status}
            aria-label={`${humanize(status)} column`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(status);
            }}
            onDragLeave={() => setDragOver((s) => (s === status ? null : s))}
            onDrop={(e) => onDrop(e, status)}
            className={cn(
              "flex w-[82vw] max-w-xs shrink-0 snap-start flex-col gap-3 rounded-3xl bg-muted/50 p-3 transition-colors sm:w-72 lg:w-auto lg:max-w-none",
              dragOver === status && "bg-primary/10 ring-2 ring-primary/40",
            )}
          >
            <header className="flex items-center justify-between px-1">
              <h3 className="flex items-center gap-2 text-sm font-medium">
                <span
                  className={cn(
                    "size-2 rounded-full",
                    columnDot[STATUS_TONE[status]],
                  )}
                  aria-hidden
                />
                {humanize(status)}
              </h3>
              <span className="rounded-full bg-background px-2 text-xs text-muted-foreground tabular-nums">
                {column.length}
              </span>
            </header>
            <ul className="flex min-h-24 flex-col gap-2">
              {column.map((task) => (
                <TaskCard key={task.id} task={task} onMove={onMove} />
              ))}
              {!column.length && (
                <li className="rounded-2xl border border-dashed p-4 text-center text-xs text-muted-foreground">
                  Drop tasks here
                </li>
              )}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

function TaskCard({
  task,
  onMove,
}: {
  task: Task;
  onMove: (task: Task, status: TaskStatus) => void;
}) {
  const overdue =
    task.dueDate &&
    task.status !== "DONE" &&
    new Date(task.dueDate) < new Date();
  return (
    <li
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData("text/task-id", task.id);
        e.dataTransfer.effectAllowed = "move";
      }}
      className="group relative cursor-grab rounded-2xl border bg-card p-3 shadow-xs transition hover:shadow-md active:cursor-grabbing"
    >
      <div className="flex items-start justify-between gap-2">
        <Link
          href={`/dashboard/tasks/${task.id}`}
          className="min-w-0 text-sm font-medium leading-snug after:absolute after:inset-0 hover:underline focus-visible:outline-none focus-visible:after:rounded-2xl focus-visible:after:ring-[3px] focus-visible:after:ring-ring/50"
        >
          {task.title}
        </Link>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="icon-xs"
                className="relative z-10 -mt-1 -mr-1 shrink-0"
                aria-label={`Move ${task.title}`}
              />
            }
          >
            <MoreHorizontal />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuGroup>
              <DropdownMenuLabel>Move to</DropdownMenuLabel>
              <DropdownMenuRadioGroup
                value={task.status}
                onValueChange={(v) => onMove(task, v as TaskStatus)}
              >
                {TASK_STATUSES.map((s) => (
                  <DropdownMenuRadioItem key={s} value={s}>
                    {humanize(s)}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <PriorityBadge priority={task.priority} />
        {task.dueDate && (
          <span
            className={cn(
              "flex items-center gap-1",
              overdue && "font-medium text-destructive",
            )}
          >
            <CalendarDays className="size-3.5" aria-hidden />
            {formatDate(task.dueDate)}
            {overdue && <span className="sr-only">(overdue)</span>}
          </span>
        )}
        {!!task._count?.comments && (
          <span className="flex items-center gap-1">
            <MessageSquare className="size-3.5" aria-hidden />{" "}
            {task._count.comments}
          </span>
        )}
        {!!task._count?.attachments && (
          <span className="flex items-center gap-1">
            <Paperclip className="size-3.5" aria-hidden />{" "}
            {task._count.attachments}
          </span>
        )}
        <span className="ml-auto">
          {task.assignee ? (
            <UserAvatar user={task.assignee} className="size-6" />
          ) : (
            <span className="text-[11px]">Unassigned</span>
          )}
        </span>
      </div>
    </li>
  );
}
