import { DEFAULT_ADMIN_ROLE, type AdminRole } from "./permissions";
import { getSession } from "./session";

/** Admin role from the verified session. Server-only: never derive permissions from client state. */
export async function getAdminRole(): Promise<AdminRole> {
  return (await getSession())?.adminRole ?? DEFAULT_ADMIN_ROLE;
}
