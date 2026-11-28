import { CompanyStep } from "@/features/vendor/apply/components/company-step";
import { vendorPortal } from "@/features/vendor/apply/data/portal";

export const metadata = { title: `Apply to join | ${vendorPortal.name}` };

export default function ApplyCompanyPage() {
  return <CompanyStep />;
}
