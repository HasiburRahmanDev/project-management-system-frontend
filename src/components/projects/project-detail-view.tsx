"use client";

import {
  Activity as ActivityIcon,
  CalendarRange,
  KanbanSquare,
  List,
  ListTodo,
  Pencil,
  Search,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ListSkeleton,
  PageSkeleton,
} from "@/components/dashboard/dashboard-skeleton";
import { Allowed } from "@/components/shared/can";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { PageHeader } from "@/components/shared/page-header";
import { Pagination } from "@/components/shared/pagination";
import { EmptyState, QueryError } from "@/components/shared/states";
import { UserAvatar } from "@/components/shared/user-avatar";
import { TaskBoard } from "@/components/tasks/task-board";
import { TaskFormDialog } from "@/components/tasks/task-form";
import { TaskTable } from "@/components/tasks/task-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  useDebouncedValue,
  useProject,
  useProjectActivity,
  useProjectMutations,
  useTaskMutations,
  useTasks,
  useTeam,
} from "@/hooks";
import { isTeamLead } from "@/lib/permissions";
import { humanize, timeAgo } from "@/lib/utils";
import { useCurrentUser } from "@/store/auth.store";
import { useUIStore } from "@/store/ui.store";
import { PRIORITIES, TASK_STATUSES } from "@/types";
import { ProjectFormDialog } from "./project-form";
import { SprintList } from "./sprint-list";

const ALL = "all";

export function ProjectDetailView({ id }: { id: string }) {
  const router = useRouter();
  const user = useCurrentUser();
  const project = useProject(id);
  const team = useTeam(project.data?.teamId);
  const { remove } = useProjectMutations();
  const { updateStatus } = useTaskMutations(id);

  const view = useUIStore((s) => s.taskView);
  const setView = useUIStore((s) => s.setTaskView);
  const [tab, setTab] = useState<string>("tasks");
  const [search, setSearch] = useState("");
  const [sprintId, setSprintId] = useState(ALL);
  const [priority, setPriority] = useState(ALL);
  const [assigneeId, setAssigneeId] = useState(ALL);
  const searchTerm = useDebouncedValue(search.trim());

  const tasks = useTasks({
    projectId: id,
    sprintId,
    priority,
    assigneeId,
    searchTerm,
    limit: 100,
    sortBy: "createdAt",
    sortOrder: "asc",
  });

  if (project.isPending) return <PageSkeleton />;
  if (project.error)
    return <QueryError error={project.error} onRetry={project.refetch} />;

  const p = project.data;
  const members = team.data?.members ?? [];
  const lead = isTeamLead(user, team.data);
  const total = TASK_STATUSES.reduce(
    (sum, s) => sum + (p.taskCountByStatus[s] ?? 0),
    0,
  );
  const done = p.taskCountByStatus.DONE ?? 0;
  const pct = total ? Math.round((done / total) * 100) : 0;

  const sprintItems = [
    { label: "All sprints", value: ALL },
    { label: "Backlog", value: "backlog" },
    ...p.sprints.map((s) => ({ label: s.name, value: s.id })),
  ];
  const priorityItems = [
    { label: "Any priority", value: ALL },
    ...PRIORITIES.map((v) => ({ label: humanize(v), value: v })),
  ];
  const assigneeItems = [
    { label: "Anyone", value: ALL },
    ...members.map((m) => ({ label: m.user.name, value: m.userId })),
  ];

  const newTask = (
    <TaskFormDialog
      projectId={id}
      sprints={p.sprints}
      members={members}
      defaultSprintId={
        sprintId !== ALL && sprintId !== "backlog" ? sprintId : ""
      }
    />
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={
          <Link
            href={`/dashboard/teams/${p.team.id}`}
            className="hover:underline"
          >
            {p.team.name}
          </Link>
        }
        title={p.name}
        description={p.description}
        actions={
          <>
            {/* Edit/delete need team-lead rights (assertProjectAccess(…, requireLead)) */}
            <Allowed when={lead}>
              <ProjectFormDialog
                project={p}
                trigger={
                  <Button variant="outline">
                    <Pencil /> Edit
                  </Button>
                }
              />
              <ConfirmDialog
                title={`Delete ${p.name}?`}
                description="All sprints, tasks, comments and attachments in this project will be deleted."
                onConfirm={async () => {
                  await remove.mutateAsync(p.id);
                  router.replace("/dashboard/projects");
                }}
                trigger={
                  <Button
                    variant="destructive"
                    size="icon"
                    aria-label="Delete project"
                  >
                    <Trash2 />
                  </Button>
                }
              />
            </Allowed>
            {newTask}
          </>
        }
      />

      <section
        aria-label="Progress"
        className="grid gap-4 rounded-3xl border bg-card p-4 sm:grid-cols-[1fr_auto] sm:items-center sm:p-5"
      >
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="font-medium">{pct}% complete</span>
            <span className="text-muted-foreground tabular-nums">
              {done} / {total} tasks done
            </span>
          </div>
          <Progress value={pct} aria-label="Project completion" />
        </div>
        <dl className="grid grid-cols-4 gap-4 text-center text-xs sm:gap-6">
          {TASK_STATUSES.map((s) => (
            <div key={s}>
              <dt className="text-muted-foreground">{humanize(s)}</dt>
              <dd className="font-heading text-lg font-semibold tabular-nums">
                {p.taskCountByStatus[s] ?? 0}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <Tabs value={tab} onValueChange={(v) => setTab(v as string)}>
        <TabsList>
          <TabsTrigger value="tasks">
            <ListTodo /> Tasks
          </TabsTrigger>
          <TabsTrigger value="sprints">
            <CalendarRange /> Sprints
          </TabsTrigger>
          <TabsTrigger value="activity">
            <ActivityIcon /> Activity
          </TabsTrigger>
        </TabsList>

        <TabsContent value="tasks" className="space-y-4 pt-4">
          <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
            <div className="relative lg:w-64">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search tasks"
                aria-label="Search tasks"
                className="pl-9"
              />
            </div>
            <div className="grid grid-cols-3 gap-2 lg:flex">
              <FilterSelect
                label="Sprint"
                items={sprintItems}
                value={sprintId}
                onChange={setSprintId}
              />
              <FilterSelect
                label="Priority"
                items={priorityItems}
                value={priority}
                onChange={setPriority}
              />
              <FilterSelect
                label="Assignee"
                items={assigneeItems}
                value={assigneeId}
                onChange={setAssigneeId}
              />
            </div>
            <fieldset className="flex gap-1 rounded-full border p-1 lg:ml-auto">
              <legend className="sr-only">View</legend>
              <Button
                size="sm"
                variant={view === "board" ? "secondary" : "ghost"}
                aria-pressed={view === "board"}
                onClick={() => setView("board")}
              >
                <KanbanSquare /> Board
              </Button>
              <Button
                size="sm"
                variant={view === "list" ? "secondary" : "ghost"}
                aria-pressed={view === "list"}
                onClick={() => setView("list")}
              >
                <List /> List
              </Button>
            </fieldset>
          </div>

          {tasks.isPending ? (
            <ListSkeleton />
          ) : tasks.error ? (
            <QueryError error={tasks.error} onRetry={tasks.refetch} />
          ) : !tasks.data.data.length &&
            !searchTerm &&
            sprintId === ALL &&
            priority === ALL &&
            assigneeId === ALL ? (
            <EmptyState
              icon={ListTodo}
              title="No tasks yet"
              description="Create the first task for this project."
              action={newTask}
            />
          ) : view === "board" ? (
            <div aria-busy={tasks.isFetching}>
              <TaskBoard
                tasks={tasks.data.data}
                onMove={(task, status) =>
                  updateStatus.mutate({ id: task.id, status })
                }
              />
            </div>
          ) : tasks.data.data.length ? (
            <TaskTable tasks={tasks.data.data} />
          ) : (
            <p className="py-10 text-center text-sm text-muted-foreground">
              No tasks match these filters.
            </p>
          )}
        </TabsContent>

        <TabsContent value="sprints" className="pt-4">
          <SprintList
            projectId={id}
            canManage={lead}
            onOpen={(sid) => {
              setSprintId(sid);
              setTab("tasks");
            }}
          />
        </TabsContent>

        <TabsContent value="activity" className="pt-4">
          <ProjectActivity projectId={id} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function FilterSelect({
  label,
  items,
  value,
  onChange,
}: {
  label: string;
  items: { label: string; value: string }[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <Select
      items={items}
      value={value}
      onValueChange={(v) => onChange((v as string) ?? ALL)}
    >
      <SelectTrigger
        className="w-full lg:w-40"
        aria-label={`Filter by ${label.toLowerCase()}`}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {items.map((i) => (
          <SelectItem key={i.value} value={i.value}>
            {i.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function ProjectActivity({ projectId }: { projectId: string }) {
  const [page, setPage] = useState(1);
  const { data, isPending, error, refetch } = useProjectActivity(
    projectId,
    page,
  );
  if (isPending) return <ListSkeleton rows={5} />;
  if (error) return <QueryError error={error} onRetry={refetch} />;
  if (!data.data.length)
    return (
      <EmptyState
        icon={ActivityIcon}
        title="No activity yet"
        description="Task changes, comments and uploads show up here."
      />
    );
  return (
    <div className="space-y-4">
      <ol className="space-y-4 rounded-3xl border bg-card p-5">
        {data.data.map((a) => (
          <li key={a.id} className="flex gap-3 text-sm">
            <UserAvatar user={a.user} className="size-7" />
            <div className="min-w-0">
              <p>
                <span className="font-medium">{a.user?.name ?? "Someone"}</span>{" "}
                {a.action}
                {a.task && (
                  <>
                    {" · "}
                    <Link
                      href={`/dashboard/tasks/${a.task.id}`}
                      className="text-primary hover:underline"
                    >
                      {a.task.title}
                    </Link>
                  </>
                )}
              </p>
              <time
                dateTime={a.createdAt}
                className="text-xs text-muted-foreground"
              >
                {timeAgo(a.createdAt)}
              </time>
            </div>
          </li>
        ))}
      </ol>
      <Pagination meta={data.meta} onPageChange={setPage} />
    </div>
  );
}
