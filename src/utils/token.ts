import Cookies from "js-cookie";
import { ROLE_COOKIE, TOKEN_COOKIE, type Role } from "@/config/roles";

/** Seconds-since-epoch expiry of a JWT, read without verifying it (the API verifies). */
export function jwtExp(token?: string | null): number | null {
  if (!token) return null;
  try {
    const payload = token.split(".")[1];
    const json = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/")));
    return typeof json.exp === "number" ? json.exp : null;
  } catch {
    return null;
  }
}

const cookieOptions = (expires?: Date) => ({
  path: "/",
  sameSite: "strict" as const,
  secure: typeof window !== "undefined" && window.location.protocol === "https:",
  expires,
});

/**
 * Routing cookies for `src/proxy.ts`. They live as long as the refresh token,
 * because an expired access token is renewed on the next API call.
 */
export function setRoutingCookies(token: string, role: Role, refreshExpiresAt?: string | null) {
  const expires = refreshExpiresAt ? new Date(refreshExpiresAt) : new Date(Date.now() + 7 * 86_400_000);
  Cookies.set(TOKEN_COOKIE, token, cookieOptions(expires));
  Cookies.set(ROLE_COOKIE, role, cookieOptions(expires));
}

export function clearRoutingCookies() {
  Cookies.remove(TOKEN_COOKIE, { path: "/" });
  Cookies.remove(ROLE_COOKIE, { path: "/" });
}
