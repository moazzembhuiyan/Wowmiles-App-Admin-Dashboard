import { listTeam } from "@/features/admin/team/api";
import { TeamView } from "@/features/admin/team/components/team-view";

export default async function TeamPage() {
  return <TeamView members={await listTeam()} />;
}
