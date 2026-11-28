import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageMeta } from "@/components/layout/page-meta";
import { SupplierCampaignView } from "@/features/admin/campaigns/components/supplier-campaign";
import { getSupplierCampaign } from "@/features/admin/campaigns/api";

export const metadata: Metadata = { title: "Supplier campaign" };

export default async function SupplierCampaignPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const campaign = await getSupplierCampaign(id);
  if (!campaign) notFound();

  return (
    <>
      <PageMeta title={campaign.title} subtitle={campaign.published} />
      <SupplierCampaignView campaign={campaign} />
    </>
  );
}
