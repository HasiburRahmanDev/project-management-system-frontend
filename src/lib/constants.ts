import type { Role } from "@/types";

export const ACCESS_COOKIE = "accessToken";
export const REFRESH_COOKIE = "refreshToken";

// Mirrors the backend's cookie lifetimes (JWT_ACCESS/REFRESH_EXPIRES_IN).
export const ACCESS_MAX_AGE = 60 * 60 * 24;
export const REFRESH_MAX_AGE = 60 * 60 * 24 * 7;

export const AUTH_ROUTES = [
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
];

/** Route prefixes restricted to specific platform roles (enforced in proxy.ts and on the server). */
export const ROLE_ROUTES: { prefix: string; roles: Role[] }[] = [
  { prefix: "/dashboard/admin", roles: ["OWNER", "ADMIN"] },
];

export const BOOKING_PRICE = 1200;
