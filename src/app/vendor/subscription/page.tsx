import type { Metadata } from "next";
import { SubscriptionOverview } from "@/features/vendor/subscription/components/subscription-overview";

export const metadata: Metadata = { title: "Subscription" };

export default function SubscriptionPage() {
  return <SubscriptionOverview />;
}
