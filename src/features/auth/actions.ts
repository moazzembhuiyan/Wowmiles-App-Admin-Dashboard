"use server";

import { loginWithEmail, logoutFromBackend } from "./backend";
import { roleHome } from "./roles";
import { clearSession, getSession, saveSession } from "./session";

export async function loginAction(email: string, password: string): Promise<{ home: string } | { error: string }> {
  const result = await loginWithEmail(email.trim().toLowerCase(), password);
  if ("error" in result) return result;
  await saveSession(result.session);
  return { home: roleHome[result.session.role] };
}

export async function logoutAction() {
  const session = await getSession();
  if (session) await logoutFromBackend(session);
  await clearSession();
}
