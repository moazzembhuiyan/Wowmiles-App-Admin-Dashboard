import { redirect } from "next/navigation";
import { SetPasswordForm } from "@/features/auth/components/set-password-form";
import { getSession } from "@/features/auth/session";
import { adminPortal } from "../portal";

export const metadata = { title: `Set your password | ${adminPortal.name}` };

export default async function SetPasswordPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  return <SetPasswordForm email={session.email} />;
}
