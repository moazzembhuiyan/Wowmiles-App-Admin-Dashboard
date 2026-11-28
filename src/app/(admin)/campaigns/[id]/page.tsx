import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PageMeta } from "@/components/layout/page-meta";
import { CampaignDetail } from "@/features/admin/campaigns/components/campaign-detail";
import { getCampaign } from "@/features/admin/campaigns/api";

export const metadata: Metadata = { title: "Campaign" };

export default async function CampaignPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const campaign = await getCampaign(id);
  if (!campaign) notFound();
  if (campaign.status === "Blocked") redirect(`/campaigns/supplier/${campaign.id}`);

  const period = campaign.periodLong.replace(/ 20\d\d/g, "");
  return (
    <>
      <PageMeta
        title={campaign.name}
        subtitle={`${campaign.status} · ${period} · funded by ${campaign.publisher}`}
      />
      <CampaignDetail campaign={campaign} />
    </>
  );
}
