"use client";

import {
  FolderKanban,
  LogOut,
  Pencil,
  Trash2,
  UserMinus,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ListSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { ProjectFormDialog } from "@/components/projects/project-form";
import { Allowed } from "@/components/shared/can";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState, QueryError } from "@/components/shared/states";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTeam, useTeamMutations } from "@/hooks";
import { isOrganizationOwner, isTeamLead } from "@/lib/permissions";
import { formatDate } from "@/lib/utils";
import { useCurrentUser } from "@/store/auth.store";
import type { TeamRole } from "@/types";
import { AddMemberDialog } from "./add-member-form";
import { TeamFormDialog } from "./team-form";

const roleItems = [
  { label: "Lead", value: "LEAD" },
  { label: "Member", value: "MEMBER" },
];

export function TeamDetailView({ id }: { id: string }) {
  const router = useRouter();
  const user = useCurrentUser();
  const { data: team, isPending, error, refetch } = useTeam(id);
  const { remove, updateRole, removeMember } = useTeamMutations();

  if (isPending) return <ListSkeleton />;
  if (error) return <QueryError error={error} onRetry={refetch} />;

  // Mirrors team.service.ts: leads manage members/projects; only the org owner
  // changes roles or deletes the team; anyone may leave on their own.
  const lead = isTeamLead(user, team);
  const orgOwner = isOrganizationOwner(user, team.organization);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={
          <Link
            href={`/dashboard/organizations/${team.organization.id}`}
            className="hover:underline"
          >
            {team.organization.name}
          </Link>
        }
        title={team.name}
        description={`${team.members.length} members · ${team.projects.length} projects`}
        actions={
          <>
            <Allowed when={lead}>
              <TeamFormDialog
                team={team}
                trigger={
                  <Button variant="outline">
                    <Pencil /> Rename
                  </Button>
                }
              />
            </Allowed>
            <Allowed when={orgOwner}>
              <ConfirmDialog
                title={`Delete ${team.name}?`}
                description="All of this team's projects, sprints and tasks will be deleted."
                onConfirm={async () => {
                  await remove.mutateAsync(team.id);
                  router.replace(
                    `/dashboard/organizations/${team.organization.id}`,
                  );
                }}
                trigger={
                  <Button variant="destructive">
                    <Trash2 /> Delete team
                  </Button>
                }
              />
            </Allowed>
            <Allowed when={lead}>
              <AddMemberDialog
                teamId={team.id}
                canAssignLead={orgOwner || lead}
              />
            </Allowed>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="size-4" aria-hidden /> Members
            </CardTitle>
          </CardHeader>
          <CardContent>
            {team.members.length ? (
              <ul className="divide-y">
                {team.members.map((m) => {
                  const self = m.userId === user.id;
                  return (
                    <li
                      key={m.id}
                      className="flex flex-wrap items-center gap-3 py-3"
                    >
                      <UserAvatar user={m.user} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">
                          {m.user.name}{" "}
                          {self && (
                            <span className="text-muted-foreground">(you)</span>
                          )}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {m.user.email} · joined {formatDate(m.joinedAt)}
                        </p>
                      </div>
                      {orgOwner ? (
                        <Select
                          items={roleItems}
                          value={m.role}
                          onValueChange={(role) =>
                            role &&
                            role !== m.role &&
                            updateRole.mutate({
                              teamId: team.id,
                              userId: m.userId,
                              role: role as TeamRole,
                            })
                          }
                        >
                          <SelectTrigger
                            size="sm"
                            aria-label={`Team role for ${m.user.name}`}
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {roleItems.map((r) => (
                              <SelectItem key={r.value} value={r.value}>
                                {r.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      ) : (
                        <Badge
                          variant={m.role === "LEAD" ? "default" : "secondary"}
                        >
                          {m.role === "LEAD" ? "Lead" : "Member"}
                        </Badge>
                      )}
                      {(lead || self) && (
                        <ConfirmDialog
                          title={
                            self ? "Leave this team?" : `Remove ${m.user.name}?`
                          }
                          description="Their tasks in this team's projects will be unassigned."
                          confirmLabel={self ? "Leave" : "Remove"}
                          onConfirm={async () => {
                            await removeMember.mutateAsync({
                              teamId: team.id,
                              userId: m.userId,
                            });
                            if (self && !orgOwner)
                              router.replace("/dashboard/organizations");
                          }}
                          trigger={
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              aria-label={
                                self ? "Leave team" : `Remove ${m.user.name}`
                              }
                            >
                              {self ? <LogOut /> : <UserMinus />}
                            </Button>
                          }
                        />
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="py-6 text-center text-sm text-muted-foreground">
                No members yet.
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <FolderKanban className="size-4" aria-hidden /> Projects
            </CardTitle>
            <Allowed when={lead}>
              <ProjectFormDialog
                teamId={team.id}
                trigger={
                  <Button size="sm" variant="outline">
                    New
                  </Button>
                }
              />
            </Allowed>
          </CardHeader>
          <CardContent>
            {team.projects.length ? (
              <ul className="space-y-1">
                {team.projects.map((p) => (
                  <li key={p.id}>
                    <Link
                      href={`/dashboard/projects/${p.id}`}
                      className="block rounded-xl px-2 py-2 text-sm hover:bg-muted"
                    >
                      <span className="font-medium">{p.name}</span>
                      {p.description && (
                        <span className="block truncate text-xs text-muted-foreground">
                          {p.description}
                        </span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState
                icon={FolderKanban}
                title="No projects"
                description={
                  lead ? "Create the first project for this team." : undefined
                }
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
