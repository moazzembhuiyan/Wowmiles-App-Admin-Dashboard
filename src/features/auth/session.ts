import { ADMIN_ROLE_COOKIE, SESSION_COOKIE, type Role } from "./roles";
import { DEFAULT_ADMIN_ROLE, type AdminRole } from "./permissions";

const MAX_AGE = 60 * 60 * 8;

/**
 * Prototype session: plain cookies holding the role (and the admin sub-role), read by src/proxy.ts
 * and by server components. Swap for a signed, httpOnly cookie set by the server when a real backend exists.
 */
export function startSession(role: Role, adminRole: AdminRole = DEFAULT_ADMIN_ROLE) {
  document.cookie = `${SESSION_COOKIE}=${role}; path=/; max-age=${MAX_AGE}; samesite=lax`;
  document.cookie =
    role === "admin"
      ? `${ADMIN_ROLE_COOKIE}=${adminRole}; path=/; max-age=${MAX_AGE}; samesite=lax`
      : `${ADMIN_ROLE_COOKIE}=; path=/; max-age=0; samesite=lax`;
}

export function endSession() {
  document.cookie = `${SESSION_COOKIE}=; path=/; max-age=0; samesite=lax`;
  document.cookie = `${ADMIN_ROLE_COOKIE}=; path=/; max-age=0; samesite=lax`;
}
