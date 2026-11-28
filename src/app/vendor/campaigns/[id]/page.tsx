import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCampaign } from "@/features/vendor/campaigns/api";
import { CampaignDetail } from "@/features/vendor/campaigns/components/campaign-detail";

export const metadata: Metadata = { title: "Campaign" };

export default async function CampaignPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const campaign = await getCampaign(id);
  if (!campaign) notFound();
  return <CampaignDetail campaign={campaign} />;
}
