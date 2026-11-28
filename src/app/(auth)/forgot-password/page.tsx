import { ForgotForm } from "@/features/auth/components/forgot-form";
import { adminPortal } from "../portal";

export const metadata = { title: `Forgot password | ${adminPortal.name}` };

export default async function ForgotPasswordPage({ searchParams }: { searchParams: Promise<{ email?: string }> }) {
  const { email } = await searchParams;
  return <ForgotForm portal={adminPortal} initialEmail={email ?? ""} />;
}
