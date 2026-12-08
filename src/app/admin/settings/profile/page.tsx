import { redirect } from "next/navigation";

/** The own-profile page moved to /admin/profile; keep old links working. */
export default function SettingsProfilePage() {
  redirect("/admin/profile");
}
