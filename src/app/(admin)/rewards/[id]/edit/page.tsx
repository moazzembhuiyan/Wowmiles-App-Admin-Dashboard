import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageMeta } from "@/components/layout/page-meta";
import { getRewardForEdit } from "@/features/admin/rewards/api";
import { RewardForm } from "@/features/admin/rewards/components/reward-form";

export const metadata: Metadata = { title: "Edit reward" };

export default async function EditRewardPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const reward = await getRewardForEdit(id);
  if (!reward) notFound();

  return (
    <>
      <PageMeta title="Edit reward" subtitle={reward.name} />
      <RewardForm initial={reward} />
    </>
  );
}
