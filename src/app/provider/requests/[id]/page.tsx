import { notFound } from "next/navigation";
import { RequestDetail } from "@/features/provider/requests/components/request-detail";
import { getRequest } from "@/features/provider/requests/data/requests";

export default async function ProviderRequestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const request = getRequest(id);
  if (!request) notFound();
  return <RequestDetail request={request} />;
}
