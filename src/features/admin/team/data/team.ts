export type RoleName = "Administrator" | "Operations" | "Finance" | "Read only";
export type TeamStatus = "Active" | "Suspended" | "Invited";

export type TeamMember = {
  id: string;
  name: string;
  email: string;
  role: RoleName;
  lastActive: string;
  approvals: number;
  status: TeamStatus;
};

export const roleNames: RoleName[] = ["Administrator", "Operations", "Finance", "Read only"];

export const initialTeam: TeamMember[] = [
  { id: "1", name: "Amira Nasser", email: "amira@beverlygroup.com", role: "Administrator", lastActive: "2 minutes ago", approvals: 128, status: "Active" },
  { id: "2", name: "Marco Bellini", email: "marco@beverlygroup.com", role: "Operations", lastActive: "1 hour ago", approvals: 94, status: "Active" },
  { id: "3", name: "Sara Haddad", email: "sara@beverlygroup.com", role: "Finance", lastActive: "Yesterday", approvals: 0, status: "Active" },
  { id: "4", name: "Tomas Lind", email: "tomas@beverlygroup.com", role: "Operations", lastActive: "3 days ago", approvals: 41, status: "Active" },
  { id: "5", name: "Nadia Rahman", email: "nadia@beverlygroup.com", role: "Read only", lastActive: "2 weeks ago", approvals: 0, status: "Suspended" },
];

export type Access = "Full access" | "View only" | "No access";

export type Area = { name: string; hint: string };

export const areas: Area[] = [
  { name: "Bookings", hint: "Approve, correct, reject" },
  { name: "Rewards", hint: "Pricing is set by Finance" },
  { name: "Agencies", hint: "Verify and suspend" },
  { name: "Campaigns", hint: "Needs a funded budget" },
  { name: "Events", hint: "Create and confirm attendance" },
  { name: "Finance", hint: "Rates, invoices, settlements" },
  { name: "Academy", hint: "Courses and quizzes" },
  { name: "Reports", hint: "Platform-wide figures" },
  { name: "Vendors", hint: "Terms are set by Finance" },
  { name: "Settings", hint: "Programme rules" },
  { name: "Experiences", hint: "Providers and listings" },
  { name: "Audit log", hint: "Read-only by design" },
];

const F: Access = "Full access";
const V: Access = "View only";
const N: Access = "No access";

export const rolePermissions: Record<RoleName, { blurb: string; access: Access[] }> = {
  Administrator: {
    blurb: "One person has this role",
    access: [F, F, F, F, F, F, F, F, F, F, F, V],
  },
  Operations: {
    blurb: "Two people have this role",
    access: [F, V, F, V, F, N, F, V, V, N, V, V],
  },
  Finance: {
    blurb: "One person has this role",
    access: [V, F, V, V, V, F, V, F, F, N, V, V],
  },
  "Read only": {
    blurb: "One person has this role",
    access: [V, V, V, V, V, N, V, V, V, N, V, V],
  },
};
