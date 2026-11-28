import type { Metadata } from "next";
import { LoyaltyHub } from "@/features/admin/loyalty/components/loyalty-hub";

export const metadata: Metadata = { title: "Negative balances" };

export default function NegativeBalancesPage() {
  return <LoyaltyHub view="negative" />;
}
