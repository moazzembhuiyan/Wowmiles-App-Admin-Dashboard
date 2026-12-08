import type { Metadata } from "next";
import { SupplierCampaignContainer } from "../../_components/supplier-campaign-container";

export const metadata: Metadata = { title: "Supplier campaign" };

export default async function SupplierCampaignPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <SupplierCampaignContainer id={id} />;
}
