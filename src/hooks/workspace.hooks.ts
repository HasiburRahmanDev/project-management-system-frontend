"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  activityApi,
  attachmentApi,
  bookingApi,
  commentApi,
  organizationApi,
  projectApi,
  sprintApi,
  taskApi,
  teamApi,
} from "@/api";
import { notify } from "@/lib/notify";
import {
  type ProjectFilters,
  queryKeys,
  type TaskFilters,
} from "@/lib/query-keys";
import type { Paginated, Task, TaskStatus, TeamRole } from "@/types";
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

// ---------- Organizations ----------
export const useOrganizations = () =>
  useQuery({
    queryKey: queryKeys.organizations.all,
    queryFn: organizationApi.list,
  });

export const useOrganization = (id: string) =>
  useQuery({
    queryKey: queryKeys.organizations.detail(id),
    queryFn: () => organizationApi.get(id),
  });

export function useOrganizationMutations() {
  const qc = useQueryClient();
  const invalidate = () =>
    qc.invalidateQueries({ queryKey: queryKeys.organizations.all });
  return {
    create: useMutation({
      mutationFn: (body: TCreateOrganization) => organizationApi.create(body),
      onSuccess: (org) => {
        invalidate();
        notify.success("Organization created", org.name);
      },
      onError: (e) => notify.error("Could not create organization", e),
    }),
    update: useMutation({
      mutationFn: ({
        id,
        body,
      }: {
        id: string;
        body: Partial<TCreateOrganization>;
      }) => organizationApi.update(id, body),
      onSuccess: () => {
        invalidate();
        notify.success("Organization updated");
      },
      onError: (e) => notify.error("Could not update organization", e),
    }),
    remove: useMutation({
      mutationFn: (id: string) => organizationApi.remove(id),
      onSuccess: () => {
        invalidate();
        qc.invalidateQueries({ queryKey: queryKeys.projects.all });
        notify.success("Organization deleted");
      },
      onError: (e) => notify.error("Could not delete organization", e),
    }),
  };
}

// ---------- Teams ----------
export const useTeams = (organizationId?: string) =>
  useQuery({
    queryKey: queryKeys.teams.list(organizationId),
    queryFn: () => teamApi.list(organizationId),
  });

export const useTeam = (id?: string) =>
  useQuery({
    queryKey: queryKeys.teams.detail(id ?? ""),
    queryFn: () => teamApi.get(id as string),
    enabled: !!id,
  });

export function useTeamMutations() {
  const qc = useQueryClient();
  const invalidateTeams = () => {
    qc.invalidateQueries({ queryKey: queryKeys.teams.all });
    qc.invalidateQueries({ queryKey: queryKeys.organizations.all });
  };
  return {
    create: useMutation({
      mutationFn: (body: TCreateTeam) => teamApi.create(body),
      onSuccess: (team) => {
        invalidateTeams();
        notify.success("Team created", team.name);
      },
      onError: (e) => notify.error("Could not create team", e),
    }),
    update: useMutation({
      mutationFn: ({ id, name }: { id: string; name: string }) =>
        teamApi.update(id, name),
      onSuccess: () => {
        invalidateTeams();
        notify.success("Team renamed");
      },
      onError: (e) => notify.error("Could not update team", e),
    }),
    remove: useMutation({
      mutationFn: (id: string) => teamApi.remove(id),
      onSuccess: () => {
        invalidateTeams();
        notify.success("Team deleted");
      },
      onError: (e) => notify.error("Could not delete team", e),
    }),
    addMember: useMutation({
      mutationFn: ({ teamId, body }: { teamId: string; body: TAddMember }) =>
        teamApi.addMember(teamId, body),
      onSuccess: (member) => {
        invalidateTeams();
        notify.success("Member added", member.user.name);
      },
      onError: (e) => notify.error("Could not add member", e),
    }),
    updateRole: useMutation({
      mutationFn: ({
        teamId,
        userId,
        role,
      }: {
        teamId: string;
        userId: string;
        role: TeamRole;
      }) => teamApi.updateMemberRole(teamId, userId, role),
      onSuccess: () => {
        invalidateTeams();
        notify.success("Member role updated");
      },
      onError: (e) => notify.error("Could not change role", e),
    }),
    removeMember: useMutation({
      mutationFn: ({ teamId, userId }: { teamId: string; userId: string }) =>
        teamApi.removeMember(teamId, userId),
      onSuccess: () => {
        invalidateTeams();
        qc.invalidateQueries({ queryKey: queryKeys.tasks.all });
        notify.success("Member removed");
      },
      onError: (e) => notify.error("Could not remove member", e),
    }),
  };
}

// ---------- Projects ----------
export const useProjects = (filters: ProjectFilters) =>
  useQuery({
    queryKey: queryKeys.projects.list(filters),
    queryFn: () => projectApi.list(filters),
    placeholderData: keepPreviousData,
  });

export const useProject = (id?: string) =>
  useQuery({
    queryKey: queryKeys.projects.detail(id ?? ""),
    queryFn: () => projectApi.get(id as string),
    enabled: !!id,
  });

export function useProjectMutations() {
  const qc = useQueryClient();
  const invalidate = () => {
    qc.invalidateQueries({ queryKey: queryKeys.projects.all });
    qc.invalidateQueries({ queryKey: queryKeys.teams.all });
  };
  return {
    create: useMutation({
      mutationFn: (body: TCreateProject) => projectApi.create(body),
      onSuccess: (p) => {
        invalidate();
        notify.success("Project created", p.name);
      },
      onError: (e) => notify.error("Could not create project", e),
    }),
    update: useMutation({
      mutationFn: ({ id, body }: { id: string; body: TUpdateProject }) =>
        projectApi.update(id, body),
      onSuccess: () => {
        invalidate();
        notify.success("Project updated");
      },
      onError: (e) => notify.error("Could not update project", e),
    }),
    remove: useMutation({
      mutationFn: (id: string) => projectApi.remove(id),
      onSuccess: () => {
        invalidate();
        notify.success("Project deleted");
      },
      onError: (e) => notify.error("Could not delete project", e),
    }),
  };
}

// ---------- Sprints ----------
export const useSprints = (projectId: string) =>
  useQuery({
    queryKey: queryKeys.sprints.byProject(projectId),
    queryFn: () => sprintApi.list(projectId),
  });

export function useSprintMutations(projectId: string) {
  const qc = useQueryClient();
  const invalidate = () => {
    qc.invalidateQueries({ queryKey: queryKeys.sprints.byProject(projectId) });
    qc.invalidateQueries({ queryKey: queryKeys.projects.detail(projectId) });
    qc.invalidateQueries({ queryKey: queryKeys.tasks.all });
  };
  return {
    create: useMutation({
      mutationFn: (body: Omit<TCreateSprint, "projectId">) =>
        sprintApi.create({ ...body, projectId }),
      onSuccess: (s) => {
        invalidate();
        notify.success("Sprint created", s.name);
      },
      onError: (e) => notify.error("Could not create sprint", e),
    }),
    update: useMutation({
      mutationFn: ({ id, body }: { id: string; body: TUpdateSprint }) =>
        sprintApi.update(id, body),
      onSuccess: () => {
        invalidate();
        notify.success("Sprint updated");
      },
      onError: (e) => notify.error("Could not update sprint", e),
    }),
    remove: useMutation({
      mutationFn: (id: string) => sprintApi.remove(id),
      onSuccess: () => {
        invalidate();
        notify.success(
          "Sprint deleted",
          "Its tasks moved back to the backlog.",
        );
      },
      onError: (e) => notify.error("Could not delete sprint", e),
    }),
  };
}

// ---------- Tasks ----------
export const useTasks = (filters: TaskFilters, enabled = true) =>
  useQuery({
    queryKey: queryKeys.tasks.list(filters),
    queryFn: () => taskApi.list(filters),
    placeholderData: keepPreviousData,
    enabled,
  });

export const useMyTasks = (filters: TaskFilters) =>
  useQuery({
    queryKey: queryKeys.tasks.mine(filters),
    queryFn: () => taskApi.mine(filters),
    placeholderData: keepPreviousData,
  });

export const useTask = (id: string) =>
  useQuery({
    queryKey: queryKeys.tasks.detail(id),
    queryFn: () => taskApi.get(id),
  });

export function useTaskMutations(projectId?: string) {
  const qc = useQueryClient();
  const invalidate = () => {
    qc.invalidateQueries({ queryKey: queryKeys.tasks.all });
    if (projectId) {
      qc.invalidateQueries({ queryKey: queryKeys.projects.detail(projectId) });
      qc.invalidateQueries({ queryKey: ["activities", "project", projectId] });
    }
  };
  return {
    create: useMutation({
      mutationFn: (body: TCreateTask) => taskApi.create(body),
      onSuccess: (t) => {
        invalidate();
        notify.success("Task created", t.title);
      },
      onError: (e) => notify.error("Could not create task", e),
    }),
    update: useMutation({
      mutationFn: ({ id, body }: { id: string; body: TUpdateTask }) =>
        taskApi.update(id, body),
      onSuccess: () => {
        invalidate();
        notify.success("Task updated");
      },
      onError: (e) => notify.error("Could not update task", e),
    }),
    // Optimistic: the card moves columns instantly and rolls back on error.
    updateStatus: useMutation({
      mutationFn: ({ id, status }: { id: string; status: TaskStatus }) =>
        taskApi.updateStatus(id, status),
      onMutate: async ({ id, status }) => {
        await qc.cancelQueries({ queryKey: queryKeys.tasks.all });
        const snapshot = qc.getQueriesData<Paginated<Task>>({
          queryKey: ["tasks", "list"],
        });
        qc.setQueriesData<Paginated<Task>>(
          { queryKey: ["tasks", "list"] },
          (old) =>
            old
              ? {
                  ...old,
                  data: old.data.map((t) =>
                    t.id === id ? { ...t, status } : t,
                  ),
                }
              : old,
        );
        return { snapshot };
      },
      onError: (e, _vars, ctx) => {
        for (const [key, data] of ctx?.snapshot ?? [])
          qc.setQueryData(key, data);
        notify.error("Could not move task", e);
      },
      onSettled: invalidate,
    }),
    remove: useMutation({
      mutationFn: (id: string) => taskApi.remove(id),
      onSuccess: () => {
        invalidate();
        notify.success("Task deleted");
      },
      onError: (e) => notify.error("Could not delete task", e),
    }),
  };
}

// ---------- Comments & attachments (scoped to one task) ----------
export function useTaskDetailMutations(taskId: string) {
  const qc = useQueryClient();
  const invalidate = () =>
    qc.invalidateQueries({ queryKey: queryKeys.tasks.detail(taskId) });
  return {
    addComment: useMutation({
      mutationFn: (content: string) => commentApi.create(taskId, content),
      onSuccess: invalidate,
      onError: (e) => notify.error("Could not post comment", e),
    }),
    editComment: useMutation({
      mutationFn: ({ id, content }: { id: string; content: string }) =>
        commentApi.update(id, content),
      onSuccess: invalidate,
      onError: (e) => notify.error("Could not edit comment", e),
    }),
    deleteComment: useMutation({
      mutationFn: (id: string) => commentApi.remove(id),
      onSuccess: invalidate,
      onError: (e) => notify.error("Could not delete comment", e),
    }),
    upload: useMutation({
      mutationFn: (file: File) => attachmentApi.upload(taskId, file),
      onSuccess: (a) => {
        invalidate();
        notify.success("File attached", a.fileName);
      },
      onError: (e) => notify.error("Upload failed", e),
    }),
    deleteAttachment: useMutation({
      mutationFn: (id: string) => attachmentApi.remove(id),
      onSuccess: () => {
        invalidate();
        notify.success("Attachment removed");
      },
      onError: (e) => notify.error("Could not remove attachment", e),
    }),
  };
}

// ---------- Activity ----------
export const useProjectActivity = (projectId: string, page: number) =>
  useQuery({
    queryKey: queryKeys.activities.project(projectId, page),
    queryFn: () => activityApi.project(projectId, page),
    placeholderData: keepPreviousData,
  });

// ---------- Bookings & payments ----------
export const useBookings = () =>
  useQuery({ queryKey: queryKeys.bookings, queryFn: bookingApi.list });

export function useBookingMutations() {
  const qc = useQueryClient();
  // bKash checkout happens on bKash's hosted page; the backend callback
  // redirects back to /dashboard/my-projects?status=…
  const goToGateway = ({ paymentUrl }: { paymentUrl: string }) => {
    window.location.assign(paymentUrl);
  };
  return {
    checkout: useMutation({
      mutationFn: bookingApi.create,
      onSuccess: goToGateway,
      onError: (e) => notify.error("Could not start checkout", e),
    }),
    pay: useMutation({
      mutationFn: (bookingId: string) => bookingApi.pay(bookingId),
      onSuccess: goToGateway,
      onError: (e) => notify.error("Could not start payment", e),
    }),
    cancel: useMutation({
      mutationFn: (bookingId: string) => bookingApi.cancel(bookingId),
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: queryKeys.bookings });
        notify.success(
          "Booking cancelled",
          "Any captured payment has been refunded.",
        );
      },
      onError: (e) => notify.error("Could not cancel booking", e),
    }),
  };
}
