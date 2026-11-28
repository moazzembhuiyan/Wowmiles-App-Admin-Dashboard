import type { Metadata } from "next";
import { PageMeta } from "@/components/layout/page-meta";
import { RefundForm } from "@/features/vendor/commissions/components/refund-form";

export const metadata: Metadata = { title: "Request a refund" };

export default function RequestRefundPage() {
  return (
    <>
      <PageMeta title="Request a refund" subtitle="Only uncommitted funds can be returned" />
      <RefundForm />
    </>
  );
}
