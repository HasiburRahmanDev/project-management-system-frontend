"use client";

import type { ReactNode } from "react";
import { hasRole } from "@/lib/permissions";
import { useCurrentUser } from "@/store/auth.store";
import type { Role } from "@/types";

/** Role-based rendering: shows children only to the listed platform roles. */
export function Can({
  roles,
  children,
  fallback = null,
}: {
  roles: Role[];
  children: ReactNode;
  fallback?: ReactNode;
}) {
  const user = useCurrentUser();
  return <>{hasRole(user, roles) ? children : fallback}</>;
}

/** Contextual permission gate (e.g. team lead, comment author). */
export function Allowed({
  when,
  children,
  fallback = null,
}: {
  when: boolean;
  children: ReactNode;
  fallback?: ReactNode;
}) {
  return <>{when ? children : fallback}</>;
}
