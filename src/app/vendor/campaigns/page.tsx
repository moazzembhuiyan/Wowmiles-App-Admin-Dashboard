import type { Metadata } from "next";
import { CampaignListContainer } from "./_components/containers";

export const metadata: Metadata = { title: "Campaigns" };

export default function CampaignsPage() {
  return <CampaignListContainer />;
}
