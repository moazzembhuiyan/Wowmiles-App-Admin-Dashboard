import type { Metadata } from "next";
import { PageMeta } from "@/components/layout/page-meta";
import { listVendorOptions } from "@/features/admin/campaigns/api";
import { CampaignForm } from "@/features/admin/campaigns/components/campaign-form";

export const metadata: Metadata = { title: "New campaign" };

export default async function NewCampaignPage() {
  const vendors = await listVendorOptions();
  return (
    <>
      <PageMeta title="New campaign" subtitle="What it applies to and who funds it" />
      <CampaignForm vendors={vendors} />
    </>
  );
}
