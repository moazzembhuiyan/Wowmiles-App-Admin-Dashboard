import { getActiveConfig } from "@/features/admin/settings/api";
import { CategoriesSettings } from "@/features/admin/settings/components/categories-settings";

export default async function SettingsCategoriesPage() {
  const { booking } = await getActiveConfig();
  return <CategoriesSettings booking={booking} />;
}
