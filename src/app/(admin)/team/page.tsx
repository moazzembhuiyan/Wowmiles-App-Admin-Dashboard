import type { Metadata } from "next";
import { listTeam } from "@/features/admin/team/api";
import { TeamView } from "@/features/admin/team/components/team-view";

export const metadata: Metadata = { title: "Team and roles" };

export default async function TeamPage() {
  return <TeamView members={await listTeam()} />;
}
