import type { Metadata } from "next";
import { PageMeta } from "@/components/layout/page-meta";
import { SampleDataNote } from "../../_shared/SampleDataNote";
import { BillingForm } from "../_components/billing-form";

export const metadata: Metadata = { title: "Billing details" };

export default function BillingPage() {
  return (
    <>
      <PageMeta title="Billing details" subtitle="Where Beverly sends invoices and how you pay them" />
      <div className="flex flex-col gap-5">
        <SampleDataNote />
        <BillingForm />
      </div>
    </>
  );
}
