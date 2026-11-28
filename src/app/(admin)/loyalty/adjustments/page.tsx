import type { Metadata } from "next";
import { LoyaltyHub } from "@/features/admin/loyalty/components/loyalty-hub";

export const metadata: Metadata = { title: "Adjustments" };

export default function AdjustmentsPage() {
  return <LoyaltyHub view="adjustments" />;
}
