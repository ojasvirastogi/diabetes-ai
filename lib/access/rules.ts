import type { AppUser, ProjectRole } from "@/types/domain";

export function getProjectRole(user: AppUser | null, projectId: string): ProjectRole | null {
  return user?.memberships.find((membership) => membership.projectId === projectId)?.role ?? null;
}

export function canAccessProject(user: AppUser | null, projectId: string) {
  return Boolean(getProjectRole(user, projectId));
}

export function canOpenAdminDashboard(user: AppUser | null, projectId: string) {
  return getProjectRole(user, projectId) === "admin";
}

export function canUseProductInstance(
  user: AppUser | null,
  projectId: string,
  productProjectId: string
) {
  return projectId === productProjectId && canAccessProject(user, projectId);
}
