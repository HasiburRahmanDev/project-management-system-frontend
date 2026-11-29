"use client";

import { Building2, FolderKanban, Users } from "lucide-react";
import Link from "next/link";
import { CardGridSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { Can } from "@/components/shared/can";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState, QueryError } from "@/components/shared/states";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useOrganizations } from "@/hooks";
import { useCurrentUser } from "@/store/auth.store";
import { OrganizationFormDialog } from "./organization-form";

const CREATORS = ["OWNER", "ADMIN", "MANAGER"] as const;

export function OrganizationsView() {
  const user = useCurrentUser();
  const { data, isPending, error, refetch } = useOrganizations();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Organizations"
        description="Organizations you own or belong to through a team."
        actions={
          <Can roles={[...CREATORS]}>
            <OrganizationFormDialog />
          </Can>
        }
      />
      {isPending ? (
        <CardGridSkeleton />
      ) : error ? (
        <QueryError error={error} onRetry={refetch} />
      ) : !data.length ? (
        <EmptyState
          icon={Building2}
          title="No organizations yet"
          description={
            CREATORS.includes(user.role as (typeof CREATORS)[number])
              ? "Create one to start adding teams and projects."
              : "Ask a team lead to add you to a team. Its organization will appear here."
          }
          action={
            <Can roles={[...CREATORS]}>
              <OrganizationFormDialog />
            </Can>
          }
        />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((org) => (
            <li key={org.id}>
              <Link
                href={`/dashboard/organizations/${org.id}`}
                className="block h-full rounded-4xl focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                <Card className="h-full transition hover:ring-primary/40">
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between gap-2">
                      <span className="truncate">{org.name}</span>
                      {org.ownerId === user.id && (
                        <Badge variant="secondary">Owner</Badge>
                      )}
                    </CardTitle>
                    <CardDescription className="line-clamp-2 min-h-10">
                      {org.description || "No description"}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex items-center justify-between text-sm text-muted-foreground">
                    <span className="flex items-center gap-2">
                      <UserAvatar user={org.owner} className="size-6" />
                      <span className="truncate">{org.owner?.name}</span>
                    </span>
                    <span className="flex gap-3">
                      <span className="flex items-center gap-1" title="Teams">
                        <Users className="size-4" aria-hidden />{" "}
                        {org._count?.teams ?? 0}
                      </span>
                      <span
                        className="flex items-center gap-1"
                        title="Projects"
                      >
                        <FolderKanban className="size-4" aria-hidden />{" "}
                        {org._count?.projects ?? 0}
                      </span>
                    </span>
                  </CardContent>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
