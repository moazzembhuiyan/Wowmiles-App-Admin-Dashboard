import { SetPasswordGate } from "../_components/set-password-gate";
import { adminPortal } from "../_components/portals";

export const metadata = { title: `Set your password | ${adminPortal.name}` };

export default function SetNewPasswordPage() {
  return <SetPasswordGate />;
}
