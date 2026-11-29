import { FetchError, type FetchOptions, ofetch } from "ofetch";
import type { ApiResponse, Paginated } from "@/types";

// Browser API client. Requests go to the same-origin `/api/v1` rewrite (see
// next.config.ts), so the httpOnly auth cookies are sent automatically and the
// JavaScript never touches a token.

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

const raw = ofetch.create({
  baseURL: "/api/v1",
  credentials: "include",
  retry: 0,
});

let refreshing: Promise<boolean> | null = null;

/** Rotate tokens once; concurrent 401s share the same refresh request. */
function refreshSession() {
  refreshing ??= raw("/auth/refresh-token", { method: "POST" })
    .then(() => true)
    .catch(() => false)
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

const NO_REFRESH = ["/auth/login", "/auth/refresh-token", "/auth/register"];

function toApiError(error: unknown): ApiError {
  if (error instanceof FetchError) {
    const message =
      (error.data as { message?: string } | undefined)?.message ??
      error.statusMessage ??
      "Something went wrong. Please try again.";
    return new ApiError(message, error.status ?? 500);
  }
  return new ApiError(
    error instanceof Error ? error.message : "Network error",
    0,
  );
}

type Options = FetchOptions<"json">;

async function request<T>(path: string, options?: Options): Promise<T> {
  try {
    return await raw<T>(path, options);
  } catch (error) {
    const status = error instanceof FetchError ? error.status : undefined;
    if (status === 401 && !NO_REFRESH.includes(path)) {
      if (await refreshSession()) {
        try {
          return await raw<T>(path, options);
        } catch (retryError) {
          throw toApiError(retryError);
        }
      }
      // Session is gone for good: send the user to log in again.
      if (typeof window !== "undefined") {
        const next = encodeURIComponent(window.location.pathname);
        window.location.assign(`/login?redirect=${next}`);
      }
    }
    throw toApiError(error);
  }
}

/** Unwraps the backend's `{ success, message, data }` envelope. */
export async function api<T>(path: string, options?: Options): Promise<T> {
  const res = await request<ApiResponse<T>>(path, options);
  return res.data;
}

/** For list endpoints that return `{ data, meta }`. */
export async function apiPaginated<T>(
  path: string,
  options?: Options,
): Promise<Paginated<T>> {
  const res = await request<ApiResponse<T[]>>(path, options);
  return {
    data: res.data,
    meta: res.meta ?? {
      page: 1,
      limit: res.data.length,
      total: res.data.length,
      totalPages: 1,
    },
  };
}

/** Returns the backend message for display in toasts. */
export function getErrorMessage(error: unknown) {
  if (error instanceof Error) return error.message;
  return "Something went wrong. Please try again.";
}
