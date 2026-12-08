import type { Metadata } from "next";
import { NewCampaignContainer } from "../_components/new-campaign-container";

export const metadata: Metadata = { title: "New campaign" };

export default function NewCampaignPage() {
  return <NewCampaignContainer />;
}
