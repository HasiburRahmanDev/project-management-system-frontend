import { decodeJwt, jwtVerify } from "jose";
import type { Role } from "@/types";

export interface TokenPayload {
  userId: string;
  name: string;
  email: string;
  role: Role;
  exp?: number;
}

const secret = process.env.JWT_ACCESS_SECRET
  ? new TextEncoder().encode(process.env.JWT_ACCESS_SECRET)
  : null;

/**
 * Optimistic session check for proxy.ts. With JWT_ACCESS_SECRET configured the
 * signature is verified (HS256, same as the backend); without it the token is
 * only decoded and its expiry checked. Either way the backend re-verifies the
 * token on every API call, so this only decides where to route the user.
 */
export async function readAccessToken(
  token: string | undefined,
): Promise<TokenPayload | null> {
  if (!token) return null;
  try {
    if (secret) {
      const { payload } = await jwtVerify<TokenPayload>(token, secret, {
        algorithms: ["HS256"],
      });
      return payload;
    }
    const payload = decodeJwt<TokenPayload>(token);
    if (!payload.exp || payload.exp * 1000 <= Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}
