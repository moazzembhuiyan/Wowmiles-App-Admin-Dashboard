import { getMe } from "@/features/admin/settings/api";
import { ProfileSettings } from "@/features/admin/settings/components/profile-settings";

export default async function SettingsProfilePage() {
  const me = await getMe();
  return <ProfileSettings name={me.name} email={me.email ?? ""} />;
}
