"use client";

import Link from "next/link";
import { PriorityBadge, TaskStatusBadge } from "@/components/shared/badges";
import { UserAvatar } from "@/components/shared/user-avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate } from "@/lib/utils";
import type { Task } from "@/types";

export function TaskTable({
  tasks,
  showProject,
}: {
  tasks: Task[];
  showProject?: (task: Task) => React.ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-3xl border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Task</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="hidden sm:table-cell">Priority</TableHead>
            <TableHead className="hidden md:table-cell">Assignee</TableHead>
            <TableHead className="hidden md:table-cell">Due</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {tasks.map((task) => (
            <TableRow key={task.id}>
              <TableCell className="max-w-64">
                <Link
                  href={`/dashboard/tasks/${task.id}`}
                  className="block truncate font-medium hover:underline"
                >
                  {task.title}
                </Link>
                {showProject?.(task)}
              </TableCell>
              <TableCell>
                <TaskStatusBadge status={task.status} />
              </TableCell>
              <TableCell className="hidden sm:table-cell">
                <PriorityBadge priority={task.priority} />
              </TableCell>
              <TableCell className="hidden md:table-cell">
                {task.assignee ? (
                  <span className="flex items-center gap-2">
                    <UserAvatar user={task.assignee} className="size-6" />
                    <span className="truncate">{task.assignee.name}</span>
                  </span>
                ) : (
                  <span className="text-muted-foreground">Unassigned</span>
                )}
              </TableCell>
              <TableCell className="hidden text-muted-foreground md:table-cell">
                {formatDate(task.dueDate)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
