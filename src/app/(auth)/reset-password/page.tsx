import { redirect } from "next/navigation";
import { ResetForm } from "@/features/auth/components/reset-form";
import { adminPortal, demoEmail } from "../portal";

export const metadata = { title: `Set a new password | ${adminPortal.name}` };

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string; token?: string }>;
}) {
  const { email, token } = await searchParams;
  if (token === "expired") redirect("/reset-password/expired");
  return <ResetForm email={email || demoEmail} />;
}
