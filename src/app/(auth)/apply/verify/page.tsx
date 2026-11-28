import { VerifyStep } from "@/features/vendor/apply/components/verify-step";
import { vendorPortal } from "@/features/vendor/apply/data/portal";

export const metadata = { title: `Apply: confirm email | ${vendorPortal.name}` };

export default function ApplyVerifyPage() {
  return <VerifyStep />;
}
