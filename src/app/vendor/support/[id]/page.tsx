import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RequestConversation } from "@/features/vendor/support/components/request-conversation";
import { getRequest, requests } from "@/features/vendor/support/data/support";

export const metadata: Metadata = { title: "Support request" };

export function generateStaticParams() {
  return requests.map((r) => ({ id: r.id }));
}

export default async function SupportRequestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const request = getRequest(id);
  if (!request) notFound();
  return <RequestConversation request={request} />;
}
