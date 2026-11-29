import {
  Activity,
  ArrowRight,
  Building2,
  CalendarRange,
  Check,
  KanbanSquare,
  Paperclip,
  ShieldCheck,
  Users,
} from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { BOOKING_PRICE } from "@/lib/constants";
import { formatCurrency } from "@/lib/utils";

// Fully static Server Component: prerendered at build time, zero client JS.

const features = [
  {
    icon: Building2,
    title: "Organizations & teams",
    body: "Model your company: organizations own teams, teams own projects, leads run them.",
  },
  {
    icon: KanbanSquare,
    title: "Kanban boards",
    body: "Drag tasks across To do, In progress, Review and Done. Filter by sprint, priority or assignee.",
  },
  {
    icon: CalendarRange,
    title: "Sprints & backlog",
    body: "Plan time-boxed sprints with goals and dates; deleting a sprint returns its tasks to the backlog.",
  },
  {
    icon: Paperclip,
    title: "Comments & files",
    body: "Discuss work in context and attach files up to 10 MB to any task.",
  },
  {
    icon: Activity,
    title: "Activity history",
    body: "Every status change, edit, comment and upload is logged per task and project.",
  },
  {
    icon: ShieldCheck,
    title: "Role-based access",
    body: "Admins, managers and members see exactly what they're allowed to change.",
  },
];

const roles = [
  {
    name: "Admin",
    points: [
      "Sees every organization and project",
      "Platform console with revenue",
      "Manages any team, task or booking",
    ],
  },
  {
    name: "Manager",
    points: [
      "Creates organizations",
      "Builds teams and appoints leads",
      "Plans sprints and projects",
    ],
  },
  {
    name: "Member",
    points: [
      "Works on assigned tasks",
      "Comments and uploads files",
      "Moves tasks across the board",
    ],
  },
];

export default function HomePage() {
  return (
    <>
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60%_50%_at_50%_0%,color-mix(in_oklch,var(--primary)_18%,transparent),transparent)]"
        />
        <div className="mx-auto max-w-6xl px-4 pt-16 pb-20 text-center sm:px-6 sm:pt-24">
          <p className="mx-auto mb-5 w-fit rounded-full border bg-background/60 px-3 py-1 text-xs text-muted-foreground">
            Sprints · Kanban · bKash billing
          </p>
          <h1 className="mx-auto max-w-3xl font-heading text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
            Ship projects together, without the chaos.
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base text-pretty text-muted-foreground sm:text-lg">
            One workspace for your organizations, teams, sprints and tasks, with
            permissions that match how your team actually works.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/login" className={buttonVariants({ size: "lg" })}>
              Try a demo role <ArrowRight />
            </Link>
            <Link
              href="/register"
              className={buttonVariants({ size: "lg", variant: "outline" })}
            >
              Create free account
            </Link>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="features"
        className="mx-auto max-w-6xl px-4 py-16 sm:px-6"
      >
        <h2
          id="features"
          className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl"
        >
          Everything a project needs
        </h2>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, body }) => (
            <li key={title} className="rounded-3xl border bg-card p-6">
              <Icon className="size-5 text-primary" aria-hidden />
              <h3 className="mt-4 font-medium">{title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="roles" className="bg-muted/50">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Users className="size-4" aria-hidden /> Built for every role
          </div>
          <h2
            id="roles"
            className="mt-2 font-heading text-2xl font-semibold tracking-tight sm:text-3xl"
          >
            The right controls for the right people
          </h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {roles.map((role) => (
              <div
                key={role.name}
                className="rounded-3xl border bg-background p-6"
              >
                <h3 className="font-medium">{role.name}</h3>
                <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                  {role.points.map((p) => (
                    <li key={p} className="flex gap-2">
                      <Check
                        className="mt-0.5 size-4 shrink-0 text-primary"
                        aria-hidden
                      />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        id="pricing"
        aria-labelledby="pricing-title"
        className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6"
      >
        <div className="mx-auto max-w-md rounded-4xl border bg-card p-8 text-center shadow-sm">
          <h2
            id="pricing-title"
            className="text-sm font-medium text-muted-foreground"
          >
            Project booking
          </h2>
          <p className="mt-3 font-heading text-5xl font-semibold tracking-tight">
            {formatCurrency(BOOKING_PRICE)}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            One-time, per project · paid securely with bKash
          </p>
          <ul className="mt-6 space-y-2 text-left text-sm">
            {[
              "Unlimited tasks & sprints",
              "Team roles and permissions",
              "Full refund if you cancel",
            ].map((p) => (
              <li key={p} className="flex gap-2">
                <Check className="mt-0.5 size-4 text-primary" aria-hidden /> {p}
              </li>
            ))}
          </ul>
          <Link
            href="/dashboard/my-projects"
            className={buttonVariants({ size: "lg", className: "mt-8 w-full" })}
          >
            Book a project
          </Link>
        </div>
      </section>
    </>
  );
}
