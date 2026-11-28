import type { Metadata } from "next";
import { listCampaigns, listCheckInEvents } from "@/features/vendor/campaigns/api";
import { CampaignList } from "@/features/vendor/campaigns/components/campaign-list";

export const metadata: Metadata = { title: "Campaigns" };

export default async function CampaignsPage() {
  const [campaigns, events] = await Promise.all([listCampaigns(), listCheckInEvents().catch(() => [])]);
  return <CampaignList campaigns={campaigns} eventId={events[0]?.id ?? null} />;
}
