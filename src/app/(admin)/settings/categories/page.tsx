import { listCommissions } from "@/features/admin/finance/api";
import { getActiveConfig } from "@/features/admin/settings/api";
import { CategoriesSettings } from "@/features/admin/settings/components/categories-settings";

export default async function SettingsCategoriesPage() {
  const [{ booking }, categories] = await Promise.all([getActiveConfig(), listCommissions()]);
  return <CategoriesSettings booking={booking} categories={categories} />;
}
