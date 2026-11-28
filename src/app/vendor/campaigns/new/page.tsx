import type { Metadata } from "next";
import { listLiveServices } from "@/features/vendor/campaigns/api";
import { CampaignForm } from "@/features/vendor/campaigns/components/campaign-form";

export const metadata: Metadata = { title: "New campaign" };

export default async function NewCampaignPage() {
  return <CampaignForm services={await listLiveServices()} />;
}
