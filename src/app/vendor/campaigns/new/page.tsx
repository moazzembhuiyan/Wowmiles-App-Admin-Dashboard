import type { Metadata } from "next";
import { NewCampaignContainer } from "../_components/containers";

export const metadata: Metadata = { title: "New campaign" };

export default function NewCampaignPage() {
  return <NewCampaignContainer />;
}
