import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageMeta } from "@/components/layout/page-meta";
import { SupplierCampaignView } from "@/features/admin/campaigns/components/supplier-campaign";
import { getSupplierCampaign, supplierCampaigns } from "@/features/admin/campaigns/data/campaigns";

export const metadata: Metadata = { title: "Supplier campaign" };

export function generateStaticParams() {
  return supplierCampaigns.map((c) => ({ id: c.id }));
}

export default async function SupplierCampaignPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const campaign = getSupplierCampaign(id);
  if (!campaign) notFound();

  return (
    <>
      <PageMeta title={campaign.title} subtitle={campaign.published} />
      <SupplierCampaignView campaign={campaign} />
    </>
  );
}
