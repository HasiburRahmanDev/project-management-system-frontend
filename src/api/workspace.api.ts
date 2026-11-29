import { api, apiPaginated } from "@/lib/api-client";
import type { ProjectFilters, TaskFilters } from "@/lib/query-keys";
import type {
  Activity,
  Attachment,
  Booking,
  BookingCheckout,
  Comment,
  Organization,
  OrganizationDetail,
  Project,
  ProjectDetail,
  Sprint,
  Task,
  TaskDetail,
  TaskStatus,
  Team,
  TeamDetail,
  TeamMember,
  TeamRole,
} from "@/types";
import type {
  TAddMember,
  TCreateOrganization,
  TCreateProject,
  TCreateSprint,
  TCreateTask,
  TCreateTeam,
  TUpdateProject,
  TUpdateSprint,
  TUpdateTask,
} from "@/validation";

/** Drops empty filter values so they don't reach the query string. */
const clean = <T extends object>(params: T) =>
  Object.fromEntries(
    Object.entries(params).filter(
      ([, v]) => v !== undefined && v !== "" && v !== "all",
    ),
  );

export const organizationApi = {
  list: () => api<Organization[]>("/organizations"),
  get: (id: string) => api<OrganizationDetail>(`/organizations/${id}`),
  create: (body: TCreateOrganization) =>
    api<Organization>("/organizations", { method: "POST", body }),
  update: (id: string, body: Partial<TCreateOrganization>) =>
    api<Organization>(`/organizations/${id}`, { method: "PATCH", body }),
  remove: (id: string) => api(`/organizations/${id}`, { method: "DELETE" }),
};

export const teamApi = {
  list: (organizationId?: string) =>
    api<Team[]>("/teams", { query: clean({ organizationId }) }),
  get: (id: string) => api<TeamDetail>(`/teams/${id}`),
  create: (body: TCreateTeam) => api<Team>("/teams", { method: "POST", body }),
  update: (id: string, name: string) =>
    api<Team>(`/teams/${id}`, { method: "PATCH", body: { name } }),
  remove: (id: string) => api(`/teams/${id}`, { method: "DELETE" }),
  addMember: (id: string, body: TAddMember) =>
    api<TeamMember>(`/teams/${id}/members`, { method: "POST", body }),
  updateMemberRole: (id: string, userId: string, role: TeamRole) =>
    api<TeamMember>(`/teams/${id}/members/${userId}`, {
      method: "PATCH",
      body: { role },
    }),
  removeMember: (id: string, userId: string) =>
    api(`/teams/${id}/members/${userId}`, { method: "DELETE" }),
};

export const projectApi = {
  list: (filters: ProjectFilters) =>
    apiPaginated<Project>("/projects", { query: clean(filters) }),
  get: (id: string) => api<ProjectDetail>(`/projects/${id}`),
  create: (body: TCreateProject) =>
    api<Project>("/projects", { method: "POST", body }),
  update: (id: string, body: TUpdateProject) =>
    api<Project>(`/projects/${id}`, { method: "PATCH", body }),
  remove: (id: string) => api(`/projects/${id}`, { method: "DELETE" }),
};

export const sprintApi = {
  list: (projectId: string) =>
    api<Sprint[]>("/sprints", { query: { projectId } }),
  create: (body: TCreateSprint) =>
    api<Sprint>("/sprints", { method: "POST", body }),
  update: (id: string, body: TUpdateSprint) =>
    api<Sprint>(`/sprints/${id}`, { method: "PATCH", body }),
  remove: (id: string) => api(`/sprints/${id}`, { method: "DELETE" }),
};

export const taskApi = {
  list: (filters: TaskFilters) =>
    apiPaginated<Task>("/tasks", { query: clean(filters) }),
  mine: (filters: TaskFilters) =>
    apiPaginated<Task>("/tasks/my-tasks", { query: clean(filters) }),
  get: (id: string) => api<TaskDetail>(`/tasks/${id}`),
  create: (body: TCreateTask) => api<Task>("/tasks", { method: "POST", body }),
  update: (id: string, body: TUpdateTask) =>
    api<Task>(`/tasks/${id}`, { method: "PATCH", body }),
  updateStatus: (id: string, status: TaskStatus) =>
    api<Task>(`/tasks/${id}/status`, { method: "PATCH", body: { status } }),
  remove: (id: string) => api(`/tasks/${id}`, { method: "DELETE" }),
};

export const commentApi = {
  create: (taskId: string, content: string) =>
    api<Comment>("/comments", { method: "POST", body: { taskId, content } }),
  update: (id: string, content: string) =>
    api<Comment>(`/comments/${id}`, { method: "PATCH", body: { content } }),
  remove: (id: string) => api(`/comments/${id}`, { method: "DELETE" }),
};

export const attachmentApi = {
  upload: (taskId: string, file: File) => {
    const body = new FormData();
    body.append("file", file);
    return api<Attachment>(`/attachments/task/${taskId}`, {
      method: "POST",
      body,
    });
  },
  remove: (id: string) => api(`/attachments/${id}`, { method: "DELETE" }),
};

export const activityApi = {
  project: (projectId: string, page = 1) =>
    apiPaginated<Activity>(`/activities/project/${projectId}`, {
      query: { page, limit: 15 },
    }),
};

export const bookingApi = {
  list: () => api<Booking[]>("/booking/my-bookings"),
  create: () =>
    api<BookingCheckout>("/booking/project-booking", { method: "POST" }),
  pay: (bookingId: string) =>
    api<BookingCheckout>("/booking/pay-booking", {
      method: "POST",
      body: { bookingId },
    }),
  cancel: (bookingId: string) =>
    api<{ booking: Booking }>("/booking/cancel-booking", {
      method: "POST",
      body: { bookingId },
    }),
};
