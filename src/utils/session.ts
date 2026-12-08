import { isAdminRole } from "@/config/permissions";
import { PORTAL_ROLE } from "@/config/roles";
import type { LoginData } from "@/redux/api/authApi";
import type { SetUserPayload } from "@/redux/features/authSlice";

/** Login response to the auth state, or null when the account has no dashboard (e.g. agents). */
export function toSession(data: LoginData): SetUserPayload | null {
  const role = PORTAL_ROLE[data.user.role];
  if (!role) return null;
  return {
    user: {
      name: data.user.name,
      email: data.user.email,
      role,
      adminRole: role === "admin" ? (isAdminRole(data.user.adminRole) ? data.user.adminRole : "administrator") : null,
      mustChangePassword: data.user.needsPasswordChange === true,
    },
    token: data.accessToken,
    refreshToken: data.refreshToken,
    refreshTokenExpiresAt: data.refreshTokenExpiresAt ?? null,
  };
}
