import type { Metadata } from "next";
import AgentLedgerContainer from "../_components/AgentLedgerContainer";

export const metadata: Metadata = { title: "Agent ledger" };

export default async function AgentLedgerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AgentLedgerContainer id={id} />;
}
