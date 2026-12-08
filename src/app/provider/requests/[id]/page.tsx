import type { Metadata } from "next";
import RequestDetailContainer from "../_components/RequestDetailContainer";

export const metadata: Metadata = { title: "Request" };

export default async function ProviderRequestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <RequestDetailContainer id={id} />;
}
