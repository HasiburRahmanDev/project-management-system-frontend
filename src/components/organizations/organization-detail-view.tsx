"use client";

import { FolderKanban, Pencil, Trash2, Users } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CardGridSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { Allowed } from "@/components/shared/can";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState, QueryError } from "@/components/shared/states";
import { TeamFormDialog } from "@/components/teams/team-form";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useOrganization, useOrganizationMutations } from "@/hooks";
import { isOrganizationOwner } from "@/lib/permissions";
import { formatDate } from "@/lib/utils";
import { useCurrentUser } from "@/store/auth.store";
import { OrganizationFormDialog } from "./organization-form";

export function OrganizationDetailView({ id }: { id: string }) {
  const router = useRouter();
  const user = useCurrentUser();
  const { data: org, isPending, error, refetch } = useOrganization(id);
  const { remove } = useOrganizationMutations();

  if (isPending) return <CardGridSkeleton count={3} />;
  if (error) return <QueryError error={error} onRetry={refetch} />;

  // Only the organization owner (or a platform admin) can edit, delete, or add teams.
  const isOwner = isOrganizationOwner(user, org);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={
          <Link href="/dashboard/organizations" className="hover:underline">
            Organizations
          </Link>
        }
        title={org.name}
        description={
          org.description ||
          `Owned by ${org.owner?.name} · created ${formatDate(org.createdAt)}`
        }
        actions={
          <Allowed when={isOwner}>
            <OrganizationFormDialog
              organization={org}
              trigger={
                <Button variant="outline">
                  <Pencil /> Edit
                </Button>
              }
            />
            <ConfirmDialog
              title={`Delete ${org.name}?`}
              description="This permanently deletes the organization with all of its teams, projects, sprints and tasks."
              onConfirm={async () => {
                await remove.mutateAsync(org.id);
                router.replace("/dashboard/organizations");
              }}
              trigger={
                <Button variant="destructive">
                  <Trash2 /> Delete
                </Button>
              }
            />
            <TeamFormDialog organizationId={org.id} />
          </Allowed>
        }
      />

      <section aria-labelledby="teams-heading" className="space-y-3">
        <h2 id="teams-heading" className="font-medium">
          Teams
        </h2>
        {org.teams.length ? (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {org.teams.map((team) => (
              <li key={team.id}>
                <Link
                  href={`/dashboard/teams/${team.id}`}
                  className="block rounded-4xl focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                >
                  <Card className="transition hover:ring-primary/40">
                    <CardHeader>
                      <CardTitle>{team.name}</CardTitle>
                      <CardDescription className="flex gap-4">
                        <span className="flex items-center gap-1">
                          <Users className="size-4" aria-hidden />{" "}
                          {team._count.members} members
                        </span>
                        <span className="flex items-center gap-1">
                          <FolderKanban className="size-4" aria-hidden />{" "}
                          {team._count.projects} projects
                        </span>
                      </CardDescription>
                    </CardHeader>
                  </Card>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            icon={Users}
            title="No teams yet"
            description={
              isOwner
                ? "Create a team, then add members by email."
                : "The owner hasn't created any teams you can see."
            }
            action={
              isOwner ? <TeamFormDialog organizationId={org.id} /> : undefined
            }
          />
        )}
      </section>
    </div>
  );
}
