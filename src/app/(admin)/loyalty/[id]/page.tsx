import { notFound } from "next/navigation";
import { getAgentLedger } from "@/features/admin/loyalty/api";
import { AgentLedger } from "@/features/admin/loyalty/components/agent-ledger";

export default async function AgentLedgerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const result = await getAgentLedger(id);
  if (!result) notFound();
  return <AgentLedger agent={result.agent} entries={result.entries} shortfalls={result.shortfalls} />;
}
