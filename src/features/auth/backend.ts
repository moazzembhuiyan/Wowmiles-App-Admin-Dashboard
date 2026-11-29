import { apiUrl, parseError } from "@/lib/api";
import { isAdminRole } from "./permissions";
import type { Role } from "./roles";
import { jwtExp, type Session } from "./session-token";

type LoginData = {
  user: { name: string; email: string; role: string; adminRole?: string; needsPasswordChange?: boolean };
  accessToken: string;
  refreshToken: string;
  refreshTokenExpiresAt: string;
};

/** Backend roles to dashboard portals. Agents have no dashboard. */
const PORTAL_ROLE: Record<string, Role | undefined> = { admin: "admin", provider: "provider", supplier: "vendor" };

async function post(path: string, body: unknown, token?: string) {
  const res = await fetch(apiUrl(path), {
    method: "POST",
    cache: "no-store",
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => null);
  return { res, json };
}

const toEpoch = (iso: string) => Math.floor(new Date(iso).getTime() / 1000);

function toSession(data: LoginData): Session | null {
  const role = PORTAL_ROLE[data.user.role];
  if (!role) return null;
  return {
    role,
    adminRole: role === "admin" ? (isAdminRole(data.user.adminRole) ? data.user.adminRole : "administrator") : null,
    name: data.user.name,
    email: data.user.email,
    accessToken: data.accessToken,
    accessExp: jwtExp(data.accessToken),
    refreshToken: data.refreshToken,
    refreshExp: toEpoch(data.refreshTokenExpiresAt),
    mustChangePassword: data.user.needsPasswordChange === true,
  };
}

export type LoginResult = { session: Session } | { error: string };

export async function loginWithEmail(email: string, password: string): Promise<LoginResult> {
  const { res, json } = await post("/auth/login-with-email", { email, password });
  if (!res.ok || !json?.success) {
    const err = parseError(res.status, json);
    return { error: res.status === 401 ? "That email and password do not match an account." : err.message };
  }
  const session = toSession(json.data as LoginData);
  return session ? { session } : { error: "This account does not have access to the dashboard." };
}

/** Rotates the refresh token, then re-reads the account so a role change shows up without a new sign-in. */
export async function refreshTokens(session: Session): Promise<Session | null> {
  const { res, json } = await post("/auth/refresh-token", { refreshToken: session.refreshToken });
  if (!res.ok || !json?.success) return null;
  const d = json.data as { accessToken: string; refreshToken: string; refreshTokenExpiresAt: string };
  const next: Session = {
    ...session,
    accessToken: d.accessToken,
    accessExp: jwtExp(d.accessToken),
    refreshToken: d.refreshToken,
    refreshExp: toEpoch(d.refreshTokenExpiresAt),
  };
  return withCurrentRole(next);
}

/** Best effort: if `/auth/me` fails the rotated session is kept as it was. A role no longer allowed ends the session. */
async function withCurrentRole(session: Session): Promise<Session | null> {
  try {
    const res = await fetch(apiUrl("/auth/me"), { cache: "no-store", headers: { Authorization: `Bearer ${session.accessToken}` } });
    const json = await res.json().catch(() => null);
    if (!res.ok || !json?.success) return session;
    const me = json.data as {
      name?: string;
      email?: string | null;
      role: string;
      adminRole?: string;
      needsPasswordChange?: boolean;
    };
    const role = PORTAL_ROLE[me.role];
    if (!role) return null;
    return {
      ...session,
      role,
      adminRole: role === "admin" ? (isAdminRole(me.adminRole) ? me.adminRole : "administrator") : null,
      name: me.name ?? session.name,
      email: me.email ?? session.email,
      mustChangePassword: me.needsPasswordChange === true,
    };
  } catch {
    return session;
  }
}

export type ChangePasswordResult = { ok: true } | { error: string };

/** `POST /auth/change-password`. The backend then ends every session, so the caller signs in again. */
export async function changePassword(
  session: Session,
  currentPassword: string,
  password: string,
): Promise<ChangePasswordResult> {
  const { res, json } = await post(
    "/auth/change-password",
    { currentPassword, password, confirmPassword: password },
    session.accessToken,
  );
  if (res.ok && json?.success) return { ok: true };
  if (res.status === 403) return { error: "The temporary password is not correct." };
  return { error: parseError(res.status, json).message };
}

export async function logoutFromBackend(session: Session) {
  await post("/auth/logout", { refreshToken: session.refreshToken }, session.accessToken).catch(() => null);
}

/** `POST /auth/forgot-password`. The backend answers the same for every address, so nothing here reveals an account. */
export async function requestResetLink(email: string): Promise<void> {
  await post("/auth/forgot-password", { email, method: "link" }).catch(() => null);
}

/** `POST /auth/reset-password/verify`: true while the emailed link is real, unused and unexpired. */
export async function verifyResetLink(token: string): Promise<{ email: string | null } | null> {
  try {
    const { res, json } = await post("/auth/reset-password/verify", { token });
    if (!res.ok || !json?.success) return null;
    return { email: (json.data as { email: string | null }).email };
  } catch {
    return null;
  }
}

export type ResetResult = { ok: true } | { error: string; expired?: boolean };

/** `POST /auth/reset-password` with the link token. Single use; every session of the account ends. */
export async function resetPasswordWithLink(token: string, password: string): Promise<ResetResult> {
  const { res, json } = await post("/auth/reset-password", { token, password, confirmPassword: password });
  if (res.ok && json?.success) return { ok: true };
  if (res.status === 401) return { error: "This link is invalid or has expired.", expired: true };
  return { error: parseError(res.status, json).message };
}
