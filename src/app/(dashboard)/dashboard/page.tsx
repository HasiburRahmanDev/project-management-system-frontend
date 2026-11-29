import {
  ArrowRight,
  Building2,
  CheckCircle2,
  FolderKanban,
  ListTodo,
  ShieldAlert,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import {
  PriorityBadge,
  RoleBadge,
  TaskStatusBadge,
} from "@/components/shared/badges";
import { PageHeader } from "@/components/shared/page-header";
import { UserAvatar } from "@/components/shared/user-avatar";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { canCreateOrganization, isPlatformAdmin } from "@/lib/permissions";
import {
  getCurrentUser,
  serverGet,
  serverGetPaginated,
} from "@/lib/server/session";
import { formatDate, timeAgo } from "@/lib/utils";
import type { Activity, Organization, Project, Task } from "@/types";

export const metadata: Metadata = { title: "Overview" };

// Server Component: read-only summary data is fetched on the server in
// parallel with the user's cookie, so it arrives as HTML with no client
// fetching or loading flicker. Interactive screens use TanStack Query instead.
export default async function OverviewPage({
  searchParams,
}: PageProps<"/dashboard">) {
  const [user, { denied }] = await Promise.all([
    getCurrentUser(),
    searchParams,
  ]);

  const [myTasks, doneTasks, projects, organizations, activity] =
    await Promise.all([
      serverGetPaginated<Task>("/tasks/my-tasks?limit=5&sortBy=updatedAt"),
      serverGetPaginated<Task>("/tasks/my-tasks?limit=1&status=DONE"),
      serverGetPaginated<Project>("/projects?limit=4&sortBy=updatedAt"),
      serverGet<Organization[]>("/organizations"),
      serverGetPaginated<Activity>("/activities/me?limit=8"),
    ]);

  const assigned = myTasks.meta.total;
  const completed = doneTasks.meta.total;
  const completion = assigned ? Math.round((completed / assigned) * 100) : 0;
  const firstName = user.name.split(" ")[0];

  return (
    <div className="space-y-8">
      {denied && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-3xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm"
        >
          <ShieldAlert className="size-5 shrink-0 text-amber-600" aria-hidden />
          That area is restricted to platform admins. You were redirected to
          your overview.
        </div>
      )}

      <PageHeader
        eyebrow={
          <span className="flex items-center gap-2">
            Overview <RoleBadge role={user.role} />
          </span>
        }
        title={`Welcome back, ${firstName}`}
        description="Here's what's happening across your workspace."
        actions={
          <Link href="/dashboard/projects" className={buttonVariants()}>
            Go to projects <ArrowRight />
          </Link>
        }
      />

      <section
        aria-label="Key numbers"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <Stat icon={<ListTodo />} label="Assigned to me" value={assigned} />
        <Stat
          icon={<CheckCircle2 />}
          label="Completed"
          value={completed}
          hint={`${completion}% of your tasks`}
        />
        <Stat
          icon={<FolderKanban />}
          label={isPlatformAdmin(user) ? "Projects (all)" : "Your projects"}
          value={projects.meta.total}
        />
        <Stat
          icon={<Building2 />}
          label="Organizations"
          value={organizations.length}
        />
      </section>

      <RolePanel
        role={user.role}
        canCreateOrg={canCreateOrganization(user)}
        orgCount={organizations.length}
      />

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>My recent tasks</CardTitle>
            <CardDescription>
              Tasks assigned to you, most recently updated first.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {myTasks.data.length ? (
              <ul className="divide-y">
                {myTasks.data.map((task) => (
                  <li key={task.id}>
                    <Link
                      href={`/dashboard/tasks/${task.id}`}
                      className="flex flex-col gap-2 rounded-xl py-3 hover:bg-muted/50 sm:flex-row sm:items-center sm:justify-between sm:px-2"
                    >
                      <span className="min-w-0">
                        <span className="block truncate font-medium">
                          {task.title}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          Due {formatDate(task.dueDate)}
                        </span>
                      </span>
                      <span className="flex shrink-0 gap-2">
                        <PriorityBadge priority={task.priority} />
                        <TaskStatusBadge status={task.status} />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="py-6 text-center text-sm text-muted-foreground">
                Nothing assigned to you yet.
              </p>
            )}
            <Link
              href="/dashboard/tasks"
              className={buttonVariants({
                variant: "link",
                className: "mt-2 px-0",
              })}
            >
              View all my tasks <ArrowRight />
            </Link>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Your activity</CardTitle>
            <CardDescription>Latest things you did.</CardDescription>
          </CardHeader>
          <CardContent>
            {activity.data.length ? (
              <ol className="space-y-4">
                {activity.data.map((a) => (
                  <li key={a.id} className="flex gap-3 text-sm">
                    <UserAvatar user={a.user} className="size-7" />
                    <div className="min-w-0">
                      <p>
                        <span className="font-medium">You</span> {a.action}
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
            ) : (
              <p className="py-6 text-center text-sm text-muted-foreground">
                No activity yet.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Stat({
  icon,
  label,
  value,
  hint,
}: {
  icon: ReactNode;
  label: string;
  value: number;
  hint?: string;
}) {
  return (
    <Card size="sm">
      <CardContent className="flex items-start justify-between gap-2">
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="mt-1 font-heading text-3xl font-semibold tabular-nums">
            {value}
          </p>
          {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
        </div>
        <span
          className="flex size-9 items-center justify-center rounded-2xl bg-primary/10 text-primary [&_svg]:size-4"
          aria-hidden
        >
          {icon}
        </span>
      </CardContent>
    </Card>
  );
}

/** Role-specific call to action (role-based rendering on the server). */
function RolePanel({
  role,
  canCreateOrg,
  orgCount,
}: {
  role: string;
  canCreateOrg: boolean;
  orgCount: number;
}) {
  if (role === "OWNER" || role === "ADMIN") {
    return (
      <Banner
        title="Platform console"
        body="You have platform-wide access. Review every organization, booking and payment in one place."
        href="/dashboard/admin"
        cta="Open admin console"
      />
    );
  }
  if (canCreateOrg) {
    return (
      <Banner
        title={
          orgCount ? "Grow your workspace" : "Create your first organization"
        }
        body="As a manager you can create organizations, set up teams and appoint team leads."
        href="/dashboard/organizations"
        cta="Manage organizations"
      />
    );
  }
  return (
    <Banner
      title="Ready to pick up work?"
      body="Ask a team lead to add you to a team by email, then your assigned tasks show up here."
      href="/dashboard/tasks"
      cta="See my tasks"
    />
  );
}

function Banner({
  title,
  body,
  href,
  cta,
}: {
  title: string;
  body: string;
  href: string;
  cta: string;
}) {
  return (
    <div className="flex flex-col gap-4 rounded-3xl border bg-gradient-to-br from-primary/10 via-transparent to-transparent p-5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="font-medium">{title}</p>
        <p className="text-sm text-muted-foreground">{body}</p>
      </div>
      <Link
        href={href}
        className={buttonVariants({
          variant: "outline",
          className: "shrink-0",
        })}
      >
        {cta}
      </Link>
    </div>
  );
}
