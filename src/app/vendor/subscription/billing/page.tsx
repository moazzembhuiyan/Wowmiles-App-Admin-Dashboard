import type { Metadata } from "next";
import { PageMeta } from "@/components/layout/page-meta";
import { BillingForm } from "@/features/vendor/subscription/components/billing-form";

export const metadata: Metadata = { title: "Billing details" };

export default function BillingPage() {
  return (
    <>
      <PageMeta title="Billing details" subtitle="Where Beverly sends invoices and how you pay them" />
      <BillingForm />
    </>
  );
}
