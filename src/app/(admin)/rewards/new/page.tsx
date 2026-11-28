import type { Metadata } from "next";
import { PageMeta } from "@/components/layout/page-meta";
import { RewardForm } from "@/features/admin/rewards/components/reward-form";

export const metadata: Metadata = { title: "Add reward" };

export default function AddRewardPage() {
  return (
    <>
      <PageMeta title="Add reward" subtitle="What agents can redeem, and what it costs Beverly" />
      <RewardForm />
    </>
  );
}
