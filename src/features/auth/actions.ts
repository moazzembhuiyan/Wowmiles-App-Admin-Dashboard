"use server";

import { changePassword, loginWithEmail, logoutFromBackend } from "./backend";
import { roleHome, SET_PASSWORD_PATH } from "./roles";
import { clearSession, getSession, saveSession } from "./session";

export async function loginAction(email: string, password: string): Promise<{ home: string } | { error: string }> {
  const result = await loginWithEmail(email.trim().toLowerCase(), password);
  if ("error" in result) return result;
  await saveSession(result.session);
  return { home: result.session.mustChangePassword ? SET_PASSWORD_PATH : roleHome[result.session.role] };
}

/**
 * Replaces the temporary password of an invited account. Changing it revokes every session on the
 * backend, so the user is signed in again with the new password.
 */
export async function setPasswordAction(
  currentPassword: string,
  password: string,
): Promise<{ home: string } | { error: string }> {
  const session = await getSession();
  if (!session) return { error: "Your session has ended. Sign in again." };
  const changed = await changePassword(session, currentPassword, password);
  if ("error" in changed) return changed;
  const result = await loginWithEmail(session.email, password);
  if ("error" in result) {
    await clearSession();
    return { home: "/login" };
  }
  await saveSession(result.session);
  return { home: roleHome[result.session.role] };
}

export async function logoutAction() {
  const session = await getSession();
  if (session) await logoutFromBackend(session);
  await clearSession();
}
