import type { Metadata } from "next";
import { PageMeta } from "@/components/layout/page-meta";
import { CompanyForm } from "@/features/vendor/profile/components/company-form";

export const metadata: Metadata = { title: "Company profile" };

export default function VendorProfilePage() {
  return (
    <>
      <PageMeta title="Company profile" subtitle="What agents see about Emirates in the directory" />
      <CompanyForm />
    </>
  );
}
