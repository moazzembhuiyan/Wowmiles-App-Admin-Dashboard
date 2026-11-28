import type { Metadata } from "next";
import { LoyaltyHub } from "@/features/admin/loyalty/components/loyalty-hub";

export const metadata: Metadata = { title: "Loyalty" };

export default function LoyaltyPage() {
  return <LoyaltyHub view="balances" />;
}
