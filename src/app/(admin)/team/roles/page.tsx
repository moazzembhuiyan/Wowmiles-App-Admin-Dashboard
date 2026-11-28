import { getRolePermissions, listTeam } from "@/features/admin/team/api";
import { RolesView } from "@/features/admin/team/components/roles-view";

export default async function TeamRolesPage() {
  const team = await listTeam();
  return <RolesView team={team} permissions={await getRolePermissions(team)} />;
}
