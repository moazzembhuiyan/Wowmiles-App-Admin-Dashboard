import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageMeta } from "@/components/layout/page-meta";
import { RedemptionDetail } from "@/features/admin/rewards/components/redemption-detail";
import { getRedemption } from "@/features/admin/rewards/api";

export const metadata: Metadata = { title: "Redemption" };

export default async function RedemptionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const redemption = await getRedemption(id);
  if (!redemption) notFound();

  return (
    <>
      <PageMeta
        title={redemption.reward}
        subtitle={`${redemption.agent} · claimed ${redemption.claimed.toLowerCase()} · ${redemption.publicId}`}
      />
      <RedemptionDetail redemption={redemption} />
    </>
  );
}
