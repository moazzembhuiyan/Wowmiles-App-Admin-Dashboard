import type { Metadata } from "next";
import { AgencyContainer } from "../_components/AgencyContainer";

export const metadata: Metadata = { title: "Agency" };

export default async function AgencyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AgencyContainer agencyKey={decodeURIComponent(id)} />;
}
