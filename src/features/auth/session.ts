import { SESSION_COOKIE, type Role } from "./roles";

/**
 * Prototype session: a plain cookie holding the role, read by src/proxy.ts to guard routes.
 * Swap for a signed, httpOnly cookie set by the server when a real backend exists.
 */
export function startSession(role: Role) {
  document.cookie = `${SESSION_COOKIE}=${role}; path=/; max-age=${60 * 60 * 8}; samesite=lax`;
}

export function endSession() {
  document.cookie = `${SESSION_COOKIE}=; path=/; max-age=0; samesite=lax`;
}
