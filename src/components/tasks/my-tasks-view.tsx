"use client";

import { ListTodo, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ListSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { Pagination } from "@/components/shared/pagination";
import { EmptyState, QueryError } from "@/components/shared/states";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDebouncedValue, useMyTasks } from "@/hooks";
import { humanize } from "@/lib/utils";
import { TASK_STATUSES } from "@/types";
import { TaskTable } from "./task-table";

export function MyTasksView() {
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const searchTerm = useDebouncedValue(search.trim());
  const { data, isPending, error, refetch } = useMyTasks({
    status,
    searchTerm,
    page,
    limit: 10,
    sortBy: "updatedAt",
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="My tasks"
        description="Everything assigned to you across all projects."
      />
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <Tabs
          value={status}
          onValueChange={(v) => {
            setStatus(v as string);
            setPage(1);
          }}
        >
          <TabsList className="max-w-full overflow-x-auto">
            <TabsTrigger value="all">All</TabsTrigger>
            {TASK_STATUSES.map((s) => (
              <TabsTrigger key={s} value={s}>
                {humanize(s)}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <div className="relative md:w-64">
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
            placeholder="Search my tasks"
            aria-label="Search my tasks"
            className="pl-9"
          />
        </div>
      </div>
      {isPending ? (
        <ListSkeleton />
      ) : error ? (
        <QueryError error={error} onRetry={refetch} />
      ) : !data.data.length ? (
        <EmptyState
          icon={ListTodo}
          title="Nothing here"
          description="Tasks assigned to you will show up in this list."
        />
      ) : (
        <>
          <TaskTable
            tasks={data.data}
            showProject={(t) => (
              <Link
                href={`/dashboard/projects/${t.projectId}`}
                className="text-xs text-muted-foreground hover:underline"
              >
                Open project
              </Link>
            )}
          />
          <Pagination meta={data.meta} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
