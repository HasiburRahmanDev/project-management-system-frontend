# Projectly — Project Management Frontend

Next.js 16 (App Router, Cache Components) frontend for the
[project-management-saas backend](https://github.com/HasiburRahmanDev/project-management-saas--backend).

## Quick start

```bash
cp .env.example .env     # fill in values
bun install
bun dev                  # http://localhost:3000 (backend on :8000)
```

| Variable | Where it's used |
| --- | --- |
| `BACKEND_URL` | Server-only. Target of the `/api/v1/*` rewrite and server-side fetches. |
| `JWT_ACCESS_SECRET` | Optional, server-only. Lets `proxy.ts` verify the token signature (same value as the backend). |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Google sign-in button. |
| `DEMO_{ADMIN,MANAGER,MEMBER}_{EMAIL,PASSWORD}` | Server-only. One-click demo login (Server Action). |

**Demo accounts:** the backend seeds the Admin (`testeradmin1@io.com`). The demo
Member registers itself on first click. The demo **Manager must be seeded in the
backend** (registration always creates `MEMBER`), otherwise its button shows a clear error.

## Stack

Tailwind CSS v4 · shadcn/ui (Base UI) · TanStack Query · Zustand · TanStack Form + Zod · jose · ofetch

## Architecture

**Same-origin API.** The browser calls `/api/v1/*`, which `next.config.ts` rewrites to the
backend. The backend's httpOnly `accessToken`/`refreshToken` cookies therefore live on the
frontend's domain, so `proxy.ts` and Server Components can read them, JS never touches a
token, and there are no CORS / third-party-cookie issues in production.

**Auth layers**

1. `src/proxy.ts` (Next 16's renamed middleware) — optimistic: redirects anonymous users
   from `/dashboard/**`, silently rotates an expired access token using the refresh token,
   blocks role-restricted prefixes (`/dashboard/admin` → OWNER/ADMIN), bounces signed-in
   users off auth pages.
2. `src/lib/server/session.ts` (Data Access Layer) — `getCurrentUser()` verifies the session
   with the backend (`/auth/me`) and is what the dashboard layout trusts.
3. The backend authorizes every API call. UI permission checks (`src/lib/permissions.ts`)
   mirror its rules only to hide actions that would be rejected.
4. The client API client retries once after a 401 via `/auth/refresh-token`, then sends the user to `/login`.

**Server vs Client Components**

- Server (default): layouts, marketing pages, auth page shells, dashboard **overview** and
  **admin console** (read-only data fetched on the server in parallel), and the marketing header's auth area.
- Client (`"use client"`), only where interactivity requires it: forms, the kanban board
  (drag & drop, optimistic updates), filters/search, dialogs, nav with `usePathname`.
- With Cache Components, every session read is inside `<Suspense>`, so the shells prerender
  (`◐ Partial Prerender` in the build output) and user data streams in.

**Route files:** `layout.tsx` (root, marketing, auth, dashboard shell), `loading.tsx`
(dashboard, project), `error.tsx` (root and dashboard, using `retry()`), `global-error.tsx`, `not-found.tsx`.

**State:** TanStack Query for server state (central `queryKeys`, invalidation on mutation,
optimistic task moves). Zustand for client state: a **per-request** auth store seeded with the
verified user (never a module singleton, so no cross-request leaks during SSR) and a persisted UI store (board/list view, mobile nav).

**Forms:** every form uses `useAppForm` (TanStack Form `createFormHook`) with Zod schemas in
`src/validation` that mirror the backend's `*.validation.ts` rules and messages.

**Payments (bKash):** `/dashboard/my-projects` → `POST /booking/project-booking` → redirect to
bKash → backend callback → back to `/dashboard/my-projects?status=success|failure|cancel`.
Pending bookings can be paid again, and cancelling a paid booking triggers a refund.

## Role matrix

| | Admin / Owner | Manager | Member |
| --- | --- | --- | --- |
| Admin console, all bookings & orgs | ✅ | — | — |
| Create organizations | ✅ | ✅ | — |
| Org owner actions (teams, lead roles, delete) | ✅ any org | own orgs | own orgs |
| Team lead actions (projects, sprints, members) | ✅ | if lead / org owner | if lead |
| Tasks, comments, attachments, board | ✅ | ✅ (team member) | ✅ (team member) |
