import type { AdminRole } from "@/config/permissions";
import type { ApiTeamMember, TeamPermissions } from "@/redux/api/teamApi";
import { parseApiError } from "@/utils/customMessage";
import { roleNames, type Access, type RoleName, type RolePermissions, type TeamMember, type TeamStatus } from "./team";

export type ActionResult = { ok: true } | { ok: false; error: string };

/** Backend admin role to the label the screens use, and back. */
const ROLE_LABEL: Record<AdminRole, RoleName> = {
  administrator: "Administrator",
  operations: "Operations",
  finance: "Finance",
  read_only: "Read only",
};
export const toAdminRole = (label: RoleName): AdminRole =>
  (Object.keys(ROLE_LABEL) as AdminRole[]).find((k) => ROLE_LABEL[k] === label) ?? "read_only";

const STATUS: Record<string, TeamStatus> = { active: "Active", blocked: "Suspended", pending: "Invited" };

function ago(iso: string | null): string {
  if (!iso) return "Not yet";
  const mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 2) return "Just now";
  if (mins < 60) return `${mins} minutes ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.round(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

export function toTeamMember(m: ApiTeamMember): TeamMember {
  return {
    id: m.id,
    name: m.name,
    email: m.email,
    role: ROLE_LABEL[m.adminRole],
    lastActive: ago(m.lastLoginAt),
    approvals: null,
    status: STATUS[m.status] ?? "Active",
  };
}

/** Area names on the roles screen, in display order, with the backend area key each one reads. */
const AREA_KEYS = ["bookings", "rewards", "agencies", "campaigns", "events", "finance", "academy", "reports", "vendors", "settings", "experiences", "audit"];

/** What each role may do per area, from `GET /admin/team/permissions` (`<area>.view|write` keys). */
export function toRolePermissions(data: TeamPermissions, team: TeamMember[]): RolePermissions {
  const rolesOf = (key: string) => data.permissions.find((p) => p.key === key)?.roles ?? [];
  const out = {} as RolePermissions;
  for (const role of roleNames) {
    const admin = toAdminRole(role);
    const n = team.filter((m) => m.role === role).length;
    out[role] = {
      blurb: n === 1 ? "One person has this role" : `${n} people have this role`,
      access: AREA_KEYS.map((a): Access =>
        rolesOf(`${a}.write`).includes(admin) ? "Full access" : rolesOf(`${a}.view`).includes(admin) ? "View only" : "No access",
      ),
    };
  }
  return out;
}

const MESSAGES: Record<string, string> = {
  EMAIL_IN_USE: "That email already has an account.",
  LAST_ADMINISTRATOR: "There must be at least one active administrator.",
  CANNOT_CHANGE_OWN_ROLE: "You cannot change your own role.",
  CANNOT_SUSPEND_SELF: "You cannot suspend yourself.",
  INVITE_NOT_PENDING: "This invite is no longer pending.",
  CANNOT_REMOVE_SELF: "You cannot remove yourself.",
  INVITE_PENDING: "Revoke the invite instead of removing this person.",
  ADMIN_READ_ONLY: "Your role has read-only access.",
  ADMIN_PERMISSION_DENIED: "Your role cannot do this.",
};

/** Runs a team write and turns a failure into a readable message. */
export async function runTeamAction(call: () => Promise<unknown>, opts: { removing?: boolean } = {}): Promise<ActionResult> {
  try {
    await call();
    return { ok: true };
  } catch (err) {
    const { status, code, message } = parseApiError(err);
    // Servers without the remove route answer 404 with no machine code.
    if (opts.removing && status === 404 && code.startsWith("HTTP_"))
      return { ok: false, error: "Removing members is not available on this server yet." };
    return { ok: false, error: MESSAGES[code] ?? message };
  }
}
