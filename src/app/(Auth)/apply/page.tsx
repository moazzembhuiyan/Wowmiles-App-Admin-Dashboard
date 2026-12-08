import { CompanyStep } from "./_components/company-step";
import { vendorPortal } from "./_components/portal";

export const metadata = { title: `Apply to join | ${vendorPortal.name}` };

export default function ApplyCompanyPage() {
  return <CompanyStep />;
}
