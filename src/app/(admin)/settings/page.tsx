import type { Metadata } from "next";
import { getActiveConfig } from "@/features/admin/settings/api";
import { ProgrammeSettings } from "@/features/admin/settings/components/programme-settings";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  return <ProgrammeSettings config={await getActiveConfig()} />;
}
