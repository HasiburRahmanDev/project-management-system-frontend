import type { Role, TeamDetail, User } from "@/types";

// These helpers mirror the backend's access rules (src/app/utils/access.ts and
// each service) so the UI only offers actions the API will accept. They are a
// UX layer: the backend remains the authority and re-checks every request.

type Viewer = Pick<User, "id" | "role"> | null | undefined;

export const ROLE_LABELS: Record<Role, string> = {
  OWNER: "Owner",
  ADMIN: "Admin",
  MANAGER: "Manager",
  MEMBER: "Member",
};

export const hasRole = (user: Viewer, roles: readonly Role[]) =>
  !!user && roles.includes(user.role);

/** OWNER and ADMIN bypass every membership check on the backend. */
export const isPlatformAdmin = (user: Viewer) =>
  hasRole(user, ["OWNER", "ADMIN"]);

/** POST /organizations is limited to OWNER, ADMIN and MANAGER. */
export const canCreateOrganization = (user: Viewer) =>
  hasRole(user, ["OWNER", "ADMIN", "MANAGER"]);

export const isOrganizationOwner = (
  user: Viewer,
  organization?: { ownerId: string } | null,
) => !!user && (isPlatformAdmin(user) || organization?.ownerId === user.id);

/** Team lead, organization owner or platform admin (assertTeamAccess with requireLead). */
export const isTeamLead = (user: Viewer, team?: TeamDetail | null) => {
  if (!user || !team) return false;
  if (isOrganizationOwner(user, team.organization)) return true;
  return team.members.some((m) => m.userId === user.id && m.role === "LEAD");
};

export const isTeamMember = (user: Viewer, team?: TeamDetail | null) =>
  !!user && !!team?.members.some((m) => m.userId === user.id);

/** Reporter, team lead, org owner or platform admin can delete a task. */
export const canDeleteTask = (
  user: Viewer,
  task: { reporterId: string | null },
  team?: TeamDetail | null,
) =>
  !!user &&
  (task.reporterId === user.id ||
    isPlatformAdmin(user) ||
    isTeamLead(user, team));

/** Only the author or a platform admin can edit/delete a comment. */
export const canModifyComment = (user: Viewer, comment: { userId: string }) =>
  !!user && (comment.userId === user.id || isPlatformAdmin(user));

export const canDeleteAttachment = (
  user: Viewer,
  attachment: { uploadedById: string | null },
  team?: TeamDetail | null,
) =>
  !!user &&
  (attachment.uploadedById === user.id ||
    isPlatformAdmin(user) ||
    isTeamLead(user, team));
