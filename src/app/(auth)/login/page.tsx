import { LoginForm } from "@/features/auth/components/login-form";
import { adminPortal } from "../portal";

export const metadata = { title: `Sign in | ${adminPortal.name}` };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; expired?: string }> }) {
  const { next, expired } = await searchParams;
  return <LoginForm portal={adminPortal} returnTo={next} expired={expired === "1"} />;
}
