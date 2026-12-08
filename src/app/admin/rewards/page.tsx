import type { Metadata } from "next";
import { RewardsContainer } from "./_components/rewards-container";

export const metadata: Metadata = { title: "Rewards" };

export default function RewardsPage() {
  return <RewardsContainer />;
}
