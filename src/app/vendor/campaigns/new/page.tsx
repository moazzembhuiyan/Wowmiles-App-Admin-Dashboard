import type { Metadata } from "next";
import { CampaignForm } from "@/features/vendor/campaigns/components/campaign-form";

export const metadata: Metadata = { title: "New campaign" };

export default function NewCampaignPage() {
  return <CampaignForm />;
}
