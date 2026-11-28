import type { Metadata } from "next";
import { getConversation } from "@/features/vendor/support/api";
import { RequestConversation } from "@/features/vendor/support/components/request-conversation";

export const metadata: Metadata = { title: "Support request" };

export default async function SupportRequestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { request, messages } = await getConversation(id);
  return <RequestConversation request={request} messages={messages} />;
}
