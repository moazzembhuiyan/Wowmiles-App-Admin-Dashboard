import type { Metadata } from "next";
import { CampaignDetailContainer } from "../_components/containers";

export const metadata: Metadata = { title: "Campaign" };

export default async function CampaignPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CampaignDetailContainer id={id} />;
}
