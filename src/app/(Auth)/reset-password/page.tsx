import { ResetLink } from "../_components/reset-link";
import { adminPortal } from "../_components/portals";

export const metadata = { title: `Set a new password | ${adminPortal.name}` };

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return <ResetLink token={token} />;
}
