import type { Metadata } from "next";
import { CampaignContainer } from "../_components/campaign-container";

export const metadata: Metadata = { title: "Campaign" };

export default async function CampaignPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CampaignContainer id={id} />;
}
