import { notFound } from "next/navigation";
import { AgentLedger } from "@/features/admin/loyalty/components/agent-ledger";
import { getLoyaltyAgent } from "@/features/admin/loyalty/data/loyalty";

export default async function AgentLedgerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const agent = getLoyaltyAgent(id);
  if (!agent) notFound();
  return <AgentLedger agent={agent} />;
}
