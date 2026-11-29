// Central query-key factory so invalidations always match the queries they target.
export type TaskFilters = {
  projectId?: string;
  sprintId?: string;
  status?: string;
  priority?: string;
  assigneeId?: string;
  searchTerm?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
};

export type ProjectFilters = {
  teamId?: string;
  organizationId?: string;
  searchTerm?: string;
  page?: number;
  limit?: number;
};

export const queryKeys = {
  me: ["me"] as const,
  organizations: {
    all: ["organizations"] as const,
    detail: (id: string) => ["organizations", id] as const,
  },
  teams: {
    all: ["teams"] as const,
    list: (organizationId?: string) =>
      ["teams", "list", organizationId ?? "all"] as const,
    detail: (id: string) => ["teams", id] as const,
  },
  projects: {
    all: ["projects"] as const,
    list: (filters: ProjectFilters) => ["projects", "list", filters] as const,
    detail: (id: string) => ["projects", id] as const,
  },
  sprints: {
    byProject: (projectId: string) => ["sprints", projectId] as const,
  },
  tasks: {
    all: ["tasks"] as const,
    list: (filters: TaskFilters) => ["tasks", "list", filters] as const,
    mine: (filters: TaskFilters) => ["tasks", "mine", filters] as const,
    detail: (id: string) => ["tasks", id] as const,
  },
  activities: {
    project: (projectId: string, page: number) =>
      ["activities", "project", projectId, page] as const,
    mine: ["activities", "me"] as const,
  },
  bookings: ["bookings"] as const,
};
