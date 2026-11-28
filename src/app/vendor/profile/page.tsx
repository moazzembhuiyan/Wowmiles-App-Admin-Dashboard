import type { Metadata } from "next";
import { PageMeta } from "@/components/layout/page-meta";
import { getPartner, toCompany } from "@/features/vendor/profile/api";
import { CompanyForm } from "@/features/vendor/profile/components/company-form";

export const metadata: Metadata = { title: "Company profile" };

export default async function VendorProfilePage() {
  const company = toCompany(await getPartner());
  return (
    <>
      <PageMeta title="Company profile" subtitle={`What agents see about ${company.tradingName} in the directory`} />
      <CompanyForm initial={company} />
    </>
  );
}
