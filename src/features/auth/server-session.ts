import { cookies } from "next/headers";
import { DEFAULT_ADMIN_ROLE, isAdminRole, type AdminRole } from "./permissions";
import { ADMIN_ROLE_COOKIE } from "./roles";

/** Admin role from the session cookie. Server-only: never derive permissions from client state. */
export async function getAdminRole(): Promise<AdminRole> {
  const value = (await cookies()).get(ADMIN_ROLE_COOKIE)?.value;
  return isAdminRole(value) ? value : DEFAULT_ADMIN_ROLE;
}
