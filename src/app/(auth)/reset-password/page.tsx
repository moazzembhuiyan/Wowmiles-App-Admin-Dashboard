import { redirect } from "next/navigation";
import { verifyResetLink } from "@/features/auth/backend";
import { ResetForm } from "@/features/auth/components/reset-form";
import { adminPortal } from "../portal";

export const metadata = { title: `Set a new password | ${adminPortal.name}` };

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  const link = token ? await verifyResetLink(token) : null;
  if (!token || !link) redirect("/reset-password/expired");
  return <ResetForm email={link.email} token={token} />;
}
