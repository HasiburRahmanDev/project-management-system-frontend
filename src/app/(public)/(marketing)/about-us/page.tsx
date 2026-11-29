import type { Metadata } from "next";
import { APP_NAME } from "@/components/brand/logo";

export const metadata: Metadata = { title: "About" };

export default function AboutUsPage() {
  return (
    <article className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
      <h1 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
        About {APP_NAME}
      </h1>
      <div className="mt-6 space-y-4 text-muted-foreground">
        <p>
          {APP_NAME} is a project management workspace for teams of any size.
          Organizations group your teams, teams own projects, and projects are
          planned in sprints and tracked on a kanban board.
        </p>
        <p>
          Access follows real responsibility: organization owners manage their
          teams, team leads run projects and sprints, and every member can pick
          up tasks, comment and share files. Platform admins can see everything.
        </p>
        <p>
          Project bookings are billed through bKash, with automatic refunds when
          a booking is cancelled.
        </p>
      </div>
    </article>
  );
}
