import { api } from "@/lib/api";
import type { AdminRole } from "@/features/auth/permissions";
import { roleNames, type Access, type RoleName, type RolePermissions, type TeamMember, type TeamStatus } from "./data/team";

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

export type ApiTeamMember = {
  id: string;
  name: string;
  email: string;
  adminRole: AdminRole;
  status: "active" | "pending" | "blocked";
  invite: { expiresAt: string; isExpired: boolean } | null;
  lastLoginAt: string | null;
};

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

export async function listTeam(): Promise<TeamMember[]> {
  const { data } = await api<ApiTeamMember[]>("/admin/team", { query: { limit: 100 } });
  return data.map(toTeamMember);
}

/** Area names on the roles screen, in display order, with the backend area key each one reads. */
const AREA_KEYS = ["bookings", "rewards", "agencies", "campaigns", "events", "finance", "academy", "reports", "vendors", "settings", "experiences", "audit"];

/** What each role may do per area, from `GET /admin/team/permissions` (`<area>.view|write` keys). */
export async function getRolePermissions(team: TeamMember[]): Promise<RolePermissions> {
  const { data } = await api<{ permissions: { key: string; roles: AdminRole[] }[] }>("/admin/team/permissions");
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
