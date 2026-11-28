import type { Metadata } from "next";
import { CampaignList } from "@/features/vendor/campaigns/components/campaign-list";

export const metadata: Metadata = { title: "Campaigns" };

export default function CampaignsPage() {
  return <CampaignList />;
}
