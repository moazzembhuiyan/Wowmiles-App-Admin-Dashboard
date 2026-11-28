import type { TeamMember } from "@/features/admin/team/data/team";

export type MemberAction = "role" | "suspend" | "reinstate" | "remove";

/** The dialog currently open on the team page. */
export type TeamDialog = { kind: "invite" } | { kind: MemberAction; member: TeamMember } | null;
