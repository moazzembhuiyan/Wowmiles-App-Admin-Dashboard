export type RoleName = "Administrator" | "Operations" | "Finance" | "Read only";
export type TeamStatus = "Active" | "Suspended" | "Invited";

export type TeamMember = {
  id: string;
  name: string;
  email: string;
  role: RoleName;
  lastActive: string;
  /** Not provided by the backend yet. */
  approvals: number | null;
  status: TeamStatus;
};

export const roleNames: RoleName[] = ["Administrator", "Operations", "Finance", "Read only"];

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

export type RolePermissions = Record<RoleName, { blurb: string; access: Access[] }>;
