import type { Metadata } from "next";
import { PageMeta } from "@/components/layout/page-meta";
import { VendorForm } from "@/features/admin/vendors/components/vendor-form";

export const metadata: Metadata = { title: "Add vendor" };

export default function NewVendorPage() {
  return (
    <>
      <PageMeta title="Add vendor" subtitle="Catalogue entry and the commercial terms behind it" />
      <VendorForm />
    </>
  );
}
