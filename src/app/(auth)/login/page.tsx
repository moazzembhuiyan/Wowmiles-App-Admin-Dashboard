import { LoginForm } from "@/features/auth/components/login-form";
import { adminPortal } from "../portal";

export const metadata = { title: `Sign in | ${adminPortal.name}` };

export default function LoginPage() {
  return <LoginForm portal={adminPortal} />;
}
