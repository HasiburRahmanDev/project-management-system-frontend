import "server-only";

export const BACKEND_API = `${process.env.BACKEND_URL ?? "http://localhost:8000"}/api/v1`;

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

/** Direct (server-to-server) call to the backend, unwrapping its envelope. */
export async function backendJson<T>(
  path: string,
  init: RequestInit = {},
): Promise<
  { ok: true; data: T } | { ok: false; status: number; message: string }
> {
  try {
    const res = await fetch(`${BACKEND_API}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        ...init.headers,
      },
      cache: "no-store",
    });
    const body = await res.json().catch(() => null);
    if (!res.ok || !body?.success) {
      return {
        ok: false,
        status: res.status,
        message: body?.message ?? `Request failed (${res.status})`,
      };
    }
    return { ok: true, data: body.data as T };
  } catch {
    return {
      ok: false,
      status: 503,
      message: "Cannot reach the API server. Is the backend running?",
    };
  }
}
