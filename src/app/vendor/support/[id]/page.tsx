import type { Metadata } from "next";
import ConversationContainer from "../_components/ConversationContainer";

export const metadata: Metadata = { title: "Support request" };

export default async function SupportRequestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ConversationContainer id={id} />;
}
