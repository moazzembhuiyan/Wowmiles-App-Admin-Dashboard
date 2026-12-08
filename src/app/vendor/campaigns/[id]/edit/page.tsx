import type { Metadata } from "next";
import { EditCampaignContainer } from "../../_components/containers";

export const metadata: Metadata = { title: "Edit campaign" };

export default async function EditCampaignPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EditCampaignContainer id={id} />;
}
