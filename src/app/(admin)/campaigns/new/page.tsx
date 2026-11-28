import type { Metadata } from "next";
import { PageMeta } from "@/components/layout/page-meta";
import { CampaignForm } from "@/features/admin/campaigns/components/campaign-form";

export const metadata: Metadata = { title: "New campaign" };

export default function NewCampaignPage() {
  return (
    <>
      <PageMeta title="New campaign" subtitle="What it applies to and who funds it" />
      <CampaignForm />
    </>
  );
}
