import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CampaignDetail } from "@/features/vendor/campaigns/components/campaign-detail";
import { campaigns, getCampaign } from "@/features/vendor/campaigns/data/campaigns";

export const metadata: Metadata = { title: "Campaign" };

export function generateStaticParams() {
  return campaigns.map((c) => ({ id: c.id }));
}

export default async function CampaignPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const campaign = getCampaign(id);
  if (!campaign) notFound();
  return <CampaignDetail campaign={campaign} />;
}
