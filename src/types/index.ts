// Mirrors the backend's Prisma enums and the shapes its services return
// (including the `include`/`select` clauses), so the UI is typed end to end.

export const ROLES = ["OWNER", "ADMIN", "MANAGER", "MEMBER"] as const;
export type Role = (typeof ROLES)[number];

export const TASK_STATUSES = ["TODO", "IN_PROGRESS", "REVIEW", "DONE"] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export const PRIORITIES = ["LOW", "MEDIUM", "HIGH", "CRITICAL"] as const;
export type Priority = (typeof PRIORITIES)[number];

export const TEAM_ROLES = ["LEAD", "MEMBER"] as const;
export type TeamRole = (typeof TEAM_ROLES)[number];

export type UserStatus = "ACTIVE" | "BLOCKED" | "DELETED";
export type BookingStatus =
  | "PENDING"
  | "CONFIRMED"
  | "CANCELLED"
  | "IN_PROGRESS"
  | "COMPLETED";
export type PaymentStatus =
  | "UNPAID"
  | "PAID"
  | "FAILED"
  | "CANCELLED"
  | "REFUNDED";

export interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
  meta?: PaginationMeta;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Paginated<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface User {
  id: string;
  name: string;
  email: string;
  imageUrl: string;
  role: Role;
  status: UserStatus;
  authProvider: "GOOGLE" | "CREDENTIAL";
  emailVerified: boolean;
  needPasswordChange: boolean;
  createdAt: string;
  updatedAt: string;
}

export type UserSummary = Pick<User, "id" | "name" | "imageUrl"> & {
  email?: string;
};

export interface Organization {
  id: string;
  name: string;
  description: string | null;
  ownerId: string;
  owner?: UserSummary;
  createdAt: string;
  updatedAt: string;
  _count?: { teams: number; projects: number };
}

export interface OrganizationDetail extends Organization {
  teams: (Team & { _count: { members: number; projects: number } })[];
}

export interface Team {
  id: string;
  name: string;
  organizationId: string;
  createdAt: string;
  updatedAt: string;
  _count?: { members: number; projects: number };
}

export interface TeamMember {
  id: string;
  role: TeamRole;
  teamId: string;
  userId: string;
  joinedAt: string;
  user: UserSummary;
}

export interface TeamDetail extends Team {
  organization: { id: string; name: string; ownerId: string };
  members: TeamMember[];
  projects: Project[];
}

export interface Project {
  id: string;
  name: string;
  description: string | null;
  teamId: string;
  organizationId: string | null;
  createdAt: string;
  updatedAt: string;
  team?: { id: string; name: string; organizationId?: string };
  _count?: { tasks: number; sprints: number };
}

export interface ProjectDetail extends Project {
  team: { id: string; name: string; organizationId: string };
  sprints: Sprint[];
  taskCountByStatus: Record<TaskStatus, number>;
}

export interface Sprint {
  id: string;
  name: string;
  goal: string | null;
  startDate: string | null;
  endDate: string | null;
  projectId: string;
  createdAt: string;
  updatedAt: string;
  _count?: { tasks: number };
}

export interface Task {
  id: string;
  title: string;
  description: string | null;
  sprintId: string | null;
  projectId: string;
  status: TaskStatus;
  priority: Priority;
  dueDate: string | null;
  assigneeId: string | null;
  reporterId: string | null;
  createdAt: string;
  updatedAt: string;
  assignee?: UserSummary | null;
  reporter?: UserSummary | null;
  _count?: { comments: number; attachments: number };
}

export interface Comment {
  id: string;
  content: string;
  taskId: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
  user: UserSummary;
}

export interface Attachment {
  id: string;
  url: string;
  fileName: string;
  taskId: string;
  uploadedById: string | null;
  createdAt: string;
}

export interface Activity {
  id: string;
  action: string;
  taskId: string | null;
  userId: string | null;
  createdAt: string;
  user?: UserSummary | null;
  task?: { id: string; title: string } | null;
}

export interface TaskDetail extends Task {
  project: { id: string; name: string; teamId: string };
  sprint: { id: string; name: string } | null;
  comments: Comment[];
  attachments: Attachment[];
  activities: Activity[];
}

export interface Payment {
  id: string;
  status: PaymentStatus;
  amount: string;
  currency: string;
  paymentGateway: string;
  bkashTrxId: string | null;
  paidAt: string | null;
  refundTrxId: string | null;
  refundAmount: string | null;
  refundAt: string | null;
  createdAt: string;
}

export interface Booking {
  id: string;
  status: BookingStatus;
  userId: string | null;
  createdAt: string;
  updatedAt: string;
  payment: Payment | null;
}

export interface BookingCheckout {
  bookingId: string;
  paymentUrl: string;
}
