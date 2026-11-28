import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageMeta } from "@/components/layout/page-meta";
import { RedemptionDetail } from "@/features/admin/rewards/components/redemption-detail";
import { getRedemption, redemptions } from "@/features/admin/rewards/data/rewards";

export const metadata: Metadata = { title: "Redemption" };

export function generateStaticParams() {
  return redemptions.map((r) => ({ id: r.id }));
}

export default async function RedemptionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const redemption = getRedemption(id);
  if (!redemption) notFound();

  return (
    <>
      <PageMeta
        title={redemption.reward}
        subtitle={`${redemption.agent} · claimed ${redemption.claimed.toLowerCase()} · ${redemption.id}`}
      />
      <RedemptionDetail redemption={redemption} />
    </>
  );
}
