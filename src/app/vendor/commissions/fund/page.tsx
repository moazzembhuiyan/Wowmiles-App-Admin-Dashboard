import type { Metadata } from "next";
import { PageMeta } from "@/components/layout/page-meta";
import { FundView } from "@/features/vendor/commissions/components/fund-view";

export const metadata: Metadata = { title: "Loyalty fund" };

export default function LoyaltyFundPage() {
  return (
    <>
      <PageMeta title="Loyalty fund" subtitle="What you have funded, what is committed and what is genuinely free" />
      <FundView />
    </>
  );
}
