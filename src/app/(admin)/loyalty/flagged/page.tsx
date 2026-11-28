import type { Metadata } from "next";
import { LoyaltyHub } from "@/features/admin/loyalty/components/loyalty-hub";

export const metadata: Metadata = { title: "Flagged activity" };

export default function FlaggedPage() {
  return <LoyaltyHub view="flagged" />;
}
