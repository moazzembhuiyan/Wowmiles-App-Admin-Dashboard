import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCampaign, listLiveServices } from "@/features/vendor/campaigns/api";
import { CampaignForm } from "@/features/vendor/campaigns/components/campaign-form";
import { EDITABLE_STATUSES } from "@/features/vendor/campaigns/data/campaigns";

export const metadata: Metadata = { title: "Edit campaign" };

export default async function EditCampaignPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [campaign, services] = await Promise.all([getCampaign(id), listLiveServices()]);
  if (!campaign || !EDITABLE_STATUSES.includes(campaign.status)) notFound();
  return <CampaignForm services={services} campaign={campaign} />;
}
