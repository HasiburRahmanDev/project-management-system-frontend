import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { ACCESS_COOKIE } from "@/lib/constants";
import type { Paginated, Role, User } from "@/types";
import { BACKEND_API } from "./backend";

// Data Access Layer: every server-side read of the session goes through here.
// The backend verifies the token (signature, expiry, user status) on /auth/me,
// so the user returned here is authoritative, unlike the optimistic proxy check.

export class ServerApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

async function authHeader() {
  const token = (await cookies()).get(ACCESS_COOKIE)?.value;
  return token ? { Authorization: `Bearer ${token}` } : null;
}

async function call<T>(
  path: string,
): Promise<{ data: T; meta?: Paginated<T>["meta"] }> {
  const headers = await authHeader();
  if (!headers) redirect("/login");

  let res: Response;
  try {
    res = await fetch(`${BACKEND_API}${path}`, { headers, cache: "no-store" });
  } catch {
    throw new ServerApiError(
      "Cannot reach the API server. Please make sure the backend is running.",
      503,
    );
  }
  if (res.status === 401) redirect("/login");
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    throw new ServerApiError(body?.message ?? "Request failed", res.status);
  }
  return body;
}

/** GET a backend resource with the caller's session (Server Components only). */
export async function serverGet<T>(path: string): Promise<T> {
  return (await call<T>(path)).data;
}

export async function serverGetPaginated<T>(
  path: string,
): Promise<Paginated<T>> {
  const body = await call<T[]>(path);
  return {
    data: body.data,
    meta: body.meta ?? {
      page: 1,
      limit: body.data.length,
      total: body.data.length,
      totalPages: 1,
    },
  };
}

/** The signed-in user, verified by the backend. Deduplicated per request. */
export const getCurrentUser = cache(async (): Promise<User> => {
  return serverGet<User>("/auth/me");
});

/** Server-side role guard for pages: redirects instead of rendering. */
export async function requireRole(roles: Role[]) {
  const user = await getCurrentUser();
  if (!roles.includes(user.role)) redirect("/dashboard?denied=1");
  return user;
}

/**
 * Cheap, non-redirecting session peek for public pages (marketing header).
 * Decodes the cookie only; never use it to authorize anything.
 */
export async function peekSession() {
  const { readAccessToken } = await import("@/lib/auth-token");
  return readAccessToken((await cookies()).get(ACCESS_COOKIE)?.value);
}
