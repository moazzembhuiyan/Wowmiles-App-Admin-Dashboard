import { vendorPortal } from "../_components/portal";
import { VerifyStep } from "../_components/verify-step";

export const metadata = { title: `Apply: confirm email | ${vendorPortal.name}` };

export default function ApplyVerifyPage() {
  return <VerifyStep />;
}
