"use client";

import { CalendarRange, FolderKanban, ListTodo, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { CardGridSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { Pagination } from "@/components/shared/pagination";
import { EmptyState, QueryError } from "@/components/shared/states";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useDebouncedValue, useProjects } from "@/hooks";
import { timeAgo } from "@/lib/utils";
import { ProjectFormDialog } from "./project-form";

export function ProjectsView() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const searchTerm = useDebouncedValue(search.trim());
  const { data, isPending, error, refetch, isFetching } = useProjects({
    searchTerm,
    page,
    limit: 9,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Projects"
        description="Projects from every team you belong to."
        actions={<ProjectFormDialog />}
      />
      <div className="relative max-w-sm">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <Input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search projects"
          aria-label="Search projects"
          className="pl-9"
        />
      </div>
      {isPending ? (
        <CardGridSkeleton />
      ) : error ? (
        <QueryError error={error} onRetry={refetch} />
      ) : !data.data.length ? (
        <EmptyState
          icon={FolderKanban}
          title={searchTerm ? "No matching projects" : "No projects yet"}
          description={
            searchTerm
              ? "Try a different search."
              : "Team leads can create projects for their team."
          }
        />
      ) : (
        <>
          <ul
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
            aria-busy={isFetching}
          >
            {data.data.map((p) => (
              <li key={p.id}>
                <Link
                  href={`/dashboard/projects/${p.id}`}
                  className="block h-full rounded-4xl focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                >
                  <Card className="h-full transition hover:ring-primary/40">
                    <CardHeader>
                      <CardDescription>{p.team?.name}</CardDescription>
                      <CardTitle className="truncate">{p.name}</CardTitle>
                      <CardDescription className="line-clamp-2 min-h-10">
                        {p.description || "No description"}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <ListTodo className="size-4" aria-hidden />{" "}
                        {p._count?.tasks ?? 0}
                      </span>
                      <span className="flex items-center gap-1">
                        <CalendarRange className="size-4" aria-hidden />{" "}
                        {p._count?.sprints ?? 0}
                      </span>
                      <span className="ml-auto text-xs">
                        Updated {timeAgo(p.updatedAt)}
                      </span>
                    </CardContent>
                  </Card>
                </Link>
              </li>
            ))}
          </ul>
          <Pagination meta={data.meta} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
