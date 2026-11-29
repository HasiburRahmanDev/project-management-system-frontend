import { type NextRequest, NextResponse } from "next/server";
import { readAccessToken, type TokenPayload } from "@/lib/auth-token";
import {
  ACCESS_COOKIE,
  ACCESS_MAX_AGE,
  AUTH_ROUTES,
  REFRESH_COOKIE,
  REFRESH_MAX_AGE,
  ROLE_ROUTES,
} from "@/lib/constants";

// Route protection (Next.js 16 renamed `middleware` to `proxy`).
//  - /dashboard/** requires a session; unauthenticated users go to /login.
//  - An expired access token is silently rotated with the refresh token.
//  - Role-restricted prefixes (ROLE_ROUTES) redirect users without the role.
//  - Signed-in users are bounced away from the auth pages.
// This is an optimistic check: Server Components re-verify through
// getCurrentUser() and the backend authorizes every API call.

const BACKEND_API = `${process.env.BACKEND_URL ?? "http://localhost:8000"}/api/v1`;

async function rotateTokens(refreshToken: string) {
  try {
    const res = await fetch(`${BACKEND_API}/auth/refresh-token`, {
      method: "POST",
      headers: { Cookie: `${REFRESH_COOKIE}=${refreshToken}` },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const body = await res.json();
    return body?.data as { accessToken: string; refreshToken: string } | null;
  } catch {
    return null;
  }
}

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const isAuthRoute = AUTH_ROUTES.some((route) => pathname.startsWith(route));
  const isProtected = pathname.startsWith("/dashboard");

  let session: TokenPayload | null = await readAccessToken(
    request.cookies.get(ACCESS_COOKIE)?.value,
  );
  let rotated: { accessToken: string; refreshToken: string } | null = null;

  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;
  if (!session && refreshToken) {
    rotated = await rotateTokens(refreshToken);
    if (rotated) {
      session = await readAccessToken(rotated.accessToken);
      // Make the fresh token visible to Server Components in this same request.
      request.cookies.set(ACCESS_COOKIE, rotated.accessToken);
      request.cookies.set(REFRESH_COOKIE, rotated.refreshToken);
    }
  }

  const withCookies = (response: NextResponse) => {
    if (rotated) {
      response.cookies.set(ACCESS_COOKIE, rotated.accessToken, {
        ...cookieOptions,
        maxAge: ACCESS_MAX_AGE,
      });
      response.cookies.set(REFRESH_COOKIE, rotated.refreshToken, {
        ...cookieOptions,
        maxAge: REFRESH_MAX_AGE,
      });
    } else if (!session && isProtected) {
      // Stale cookies would otherwise loop the user between pages.
      response.cookies.delete(ACCESS_COOKIE);
      response.cookies.delete(REFRESH_COOKIE);
    }
    return response;
  };

  if (isProtected && !session) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname + search);
    return withCookies(NextResponse.redirect(loginUrl));
  }

  if (isAuthRoute && session) {
    return withCookies(
      NextResponse.redirect(new URL("/dashboard", request.url)),
    );
  }

  const restricted = ROLE_ROUTES.find((route) =>
    pathname.startsWith(route.prefix),
  );
  if (restricted && session && !restricted.roles.includes(session.role)) {
    return withCookies(
      NextResponse.redirect(new URL("/dashboard?denied=1", request.url)),
    );
  }

  return withCookies(
    NextResponse.next({ request: { headers: request.headers } }),
  );
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/login",
    "/register",
    "/forgot-password",
    "/reset-password",
  ],
};
