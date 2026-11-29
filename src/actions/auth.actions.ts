"use server";

import { cookies } from "next/headers";
import {
  ACCESS_COOKIE,
  ACCESS_MAX_AGE,
  REFRESH_COOKIE,
  REFRESH_MAX_AGE,
} from "@/lib/constants";
import { backendJson, type TokenPair } from "@/lib/server/backend";

export type DemoRole = "ADMIN" | "MANAGER" | "MEMBER";

// Credentials stay in server-only env vars, so they never ship in the JS bundle.
const DEMO_ACCOUNTS: Record<
  DemoRole,
  { name: string; email?: string; password?: string }
> = {
  ADMIN: {
    name: "Demo Admin",
    email: process.env.DEMO_ADMIN_EMAIL,
    password: process.env.DEMO_ADMIN_PASSWORD,
  },
  MANAGER: {
    name: "Demo Manager",
    email: process.env.DEMO_MANAGER_EMAIL,
    password: process.env.DEMO_MANAGER_PASSWORD,
  },
  MEMBER: {
    name: "Demo Member",
    email: process.env.DEMO_MEMBER_EMAIL,
    password: process.env.DEMO_MEMBER_PASSWORD,
  },
};

export type ActionResult = { ok: true } | { ok: false; error: string };

async function setSessionCookies(tokens: TokenPair) {
  const store = await cookies();
  const base = {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
  };
  store.set(ACCESS_COOKIE, tokens.accessToken, {
    ...base,
    maxAge: ACCESS_MAX_AGE,
  });
  store.set(REFRESH_COOKIE, tokens.refreshToken, {
    ...base,
    maxAge: REFRESH_MAX_AGE,
  });
}

export async function demoLogin(role: DemoRole): Promise<ActionResult> {
  const account = DEMO_ACCOUNTS[role];
  if (!account) return { ok: false, error: "Unknown demo role" };
  if (!account.email || !account.password) {
    return {
      ok: false,
      error: `Demo ${role.toLowerCase()} credentials are not configured (DEMO_${role}_EMAIL / DEMO_${role}_PASSWORD).`,
    };
  }

  const credentials = JSON.stringify({
    email: account.email,
    password: account.password,
  });
  let result = await backendJson<TokenPair>("/auth/login", {
    method: "POST",
    body: credentials,
  });

  // Registration always creates a MEMBER, so the demo member can bootstrap
  // itself on a fresh database. Admin/Manager accounts must be seeded.
  if (!result.ok && role === "MEMBER" && result.message === "User not found") {
    result = await backendJson<TokenPair>("/auth/register", {
      method: "POST",
      body: JSON.stringify({
        name: account.name,
        email: account.email,
        password: account.password,
      }),
    });
  }

  if (!result.ok) {
    const notSeeded = result.message === "User not found";
    return {
      ok: false,
      error: notSeeded
        ? `The demo ${role.toLowerCase()} account (${account.email}) does not exist on the backend yet. Seed it first.`
        : result.message,
    };
  }

  await setSessionCookies(result.data);
  return { ok: true };
}
