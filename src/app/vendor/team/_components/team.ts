export type Role = "Owner" | "Manager" | "Billing" | "Staff";
export type MemberStatus = "Active" | "Invite sent" | "Removed";
export type TeamTab = "All" | "Active" | "Invited" | "Removed";

export type Member = {
  id: string;
  name: string;
  email: string;
  role: Role;
  lastActive: string;
  added: string;
  status: MemberStatus;
  /** The signed-in person. They cannot be removed or have their role changed. */
  you?: boolean;
};

export const SEAT_LIMIT = 10;

export const roleDescriptions: Record<Role, string> = {
  Owner: "Everything, including billing and the team",
  Manager: "Services, campaigns and reservations — no billing",
  Billing: "Statements, invoices and billing details only",
  Staff: "Confirm reservations and read reports",
};

/** Roles that can be assigned to a teammate. There is exactly one Owner. */
export const assignableRoles: Role[] = ["Manager", "Billing", "Staff"];

export const tabOf: Record<MemberStatus, TeamTab> = { Active: "Active", "Invite sent": "Invited", Removed: "Removed" };

export const initialMembers: Member[] = [
  { id: "m1", name: "Farah Saeed", email: "f.saeed@emirates.com", role: "Owner", lastActive: "Today, 09:12", added: "18 Dec 2025", status: "Active", you: true },
  { id: "m2", name: "Omar Haddad", email: "o.haddad@emirates.com", role: "Manager", lastActive: "2 days ago", added: "12 Feb 2026", status: "Active" },
  { id: "m3", name: "Rania Khalil", email: "ap@emirates.com", role: "Billing", lastActive: "Yesterday", added: "4 Jan 2026", status: "Active" },
  { id: "m4", name: "Layla Mansour", email: "l.mansour@emirates.com", role: "Staff", lastActive: "3 Nov 2026", added: "1 Mar 2026", status: "Active" },
  { id: "m5", name: "Yusuf Darwish", email: "y.darwish@emirates.com", role: "Staff", lastActive: "Never", added: "6 Nov 2026", status: "Invite sent" },
  { id: "m6", name: "Hana Aziz", email: "h.aziz@emirates.com", role: "Manager", lastActive: "14 Aug 2026", added: "2 Apr 2026", status: "Removed" },
];

export const seatsUsed = (members: Member[]) => members.filter((m) => m.status === "Active").length;
