import { cookies } from "next/headers";
import { SESSION_COOKIE } from "./roles";
import { cookieOptions, openSession, sealSession, type Session } from "./session-token";

export type { Session } from "./session-token";

/** The verified session of the current request, or null when signed out or expired. */
export async function getSession(): Promise<Session | null> {
  return openSession((await cookies()).get(SESSION_COOKIE)?.value);
}

/** Only callable from server actions and route handlers (cookies are read-only while rendering). */
export async function saveSession(session: Session) {
  (await cookies()).set(SESSION_COOKIE, await sealSession(session), cookieOptions(session.refreshExp));
}

export async function clearSession() {
  (await cookies()).delete(SESSION_COOKIE);
}
