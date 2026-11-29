import z from "zod";
import type { Priority, TaskStatus, TeamRole } from "@/types";
import { PRIORITIES, TASK_STATUSES, TEAM_ROLES } from "@/types";

// Form schemas mirror the backend Zod schemas in each module's *.validation.ts.
// Inputs are kept as strings (what HTML controls produce); empty optional
// strings are turned into `undefined`/`null` right before the request.

const optionalText = z.string().trim();
const optionalId = z.union([z.literal(""), z.uuid("Invalid id")]);
const optionalDate = z.union([z.literal(""), z.iso.date("Invalid date")]);

// organization.validation.ts
export const organizationSchema = z.object({
  name: z.string().trim().min(1, "Organization name is required"),
  description: optionalText,
});

// team.validation.ts
export const teamSchema = z.object({
  name: z.string().trim().min(1, "Team name is required"),
});

export const addMemberSchema = z.object({
  email: z.email("A valid member email is required"),
  role: z.enum(TEAM_ROLES),
});

// project.validation.ts
export const projectSchema = z.object({
  name: z.string().trim().min(1, "Project name is required"),
  description: optionalText,
  teamId: z.uuid("A valid team id is required"),
});

/** Form schema; editing can't move a project to another team, so teamId is only required on create. */
export const projectFormSchema = (editing: boolean) =>
  projectSchema.extend({
    teamId: z
      .string()
      .refine(
        (v) => editing || z.uuid().safeParse(v).success,
        "A valid team id is required",
      ),
  });

// sprint.validation.ts (endDate must not be before startDate)
export const sprintSchema = z
  .object({
    name: z.string().trim().min(1, "Sprint name is required"),
    goal: optionalText,
    startDate: optionalDate,
    endDate: optionalDate,
  })
  .refine((v) => !v.startDate || !v.endDate || v.endDate >= v.startDate, {
    message: "endDate must be after startDate",
    path: ["endDate"],
  });

// task.validation.ts
export const taskSchema = z.object({
  title: z.string().trim().min(1, "Task title is required"),
  description: optionalText,
  sprintId: optionalId,
  assigneeId: optionalId,
  status: z.enum(TASK_STATUSES),
  priority: z.enum(PRIORITIES),
  dueDate: optionalDate,
});

// comment.validation.ts
export const commentSchema = z.object({
  content: z.string().trim().min(1, "Comment cannot be empty"),
});

// multer attachmentUpload limit is 10 MB
const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024;
export const attachmentSchema = z
  .instanceof(File)
  .refine(
    (f) => f.size <= MAX_ATTACHMENT_BYTES,
    "File must be 10 MB or smaller",
  );

export type TOrganizationForm = z.infer<typeof organizationSchema>;
export type TSprintForm = z.infer<typeof sprintSchema>;
export type TTaskForm = z.infer<typeof taskSchema>;

// Request payloads, matching the backend's inferred types.
export type TCreateOrganization = { name: string; description?: string };
export type TCreateTeam = { name: string; organizationId: string };
export type TAddMember = { email: string; role?: TeamRole };
export type TCreateProject = {
  name: string;
  description?: string;
  teamId: string;
};
export type TUpdateProject = { name?: string; description?: string };
export type TCreateSprint = {
  name: string;
  goal?: string;
  startDate?: string;
  endDate?: string;
  projectId: string;
};
export type TUpdateSprint = Partial<Omit<TCreateSprint, "projectId">>;
export type TCreateTask = {
  title: string;
  description?: string;
  projectId: string;
  sprintId?: string | null;
  assigneeId?: string | null;
  status?: TaskStatus;
  priority?: Priority;
  dueDate?: string | null;
};
export type TUpdateTask = Partial<Omit<TCreateTask, "projectId">>;

/** Form values → task payload (empty selects clear the relation). */
export function toTaskPayload(v: TTaskForm) {
  return {
    title: v.title.trim(),
    description: v.description.trim() || undefined,
    sprintId: v.sprintId || null,
    assigneeId: v.assigneeId || null,
    status: v.status,
    priority: v.priority,
    dueDate: v.dueDate ? new Date(v.dueDate).toISOString() : null,
  };
}

/** Form values → sprint payload (dates as ISO; backend coerces them). */
export function toSprintPayload(v: TSprintForm) {
  return {
    name: v.name.trim(),
    goal: v.goal.trim() || undefined,
    startDate: v.startDate ? new Date(v.startDate).toISOString() : undefined,
    endDate: v.endDate ? new Date(v.endDate).toISOString() : undefined,
  };
}
