"use client";

import { PageSkeleton } from "@/components/layout/page-skeleton";
import { RouteNotFound } from "@/components/layout/route-states";
import ErrorState from "@/components/shared/ErrorState";
import { useGetAgentLedgerQuery, useGetLoyaltyAgentQuery, useGetOpenShortfallsQuery } from "@/redux/api/loyaltyApi";
import { AgentLedger } from "./agent-ledger";
import { groupShortfalls, isNotFound, toAgentDetail, toLedgerEntry } from "./mappers";

export default function AgentLedgerContainer({ id }: { id: string }) {
  const agent = useGetLoyaltyAgentQuery(id);
  const ledger = useGetAgentLedgerQuery(id);
  const shortfalls = useGetOpenShortfallsQuery({ agent: id });

  const error = agent.error ?? ledger.error ?? shortfalls.error;
  if (isNotFound(agent.error) || isNotFound(ledger.error))
    return <RouteNotFound homeHref="/admin/loyalty" homeLabel="All balances" />;
  if (error)
    return (
      <ErrorState
        error={error}
        onRetry={() => {
          agent.refetch();
          ledger.refetch();
          shortfalls.refetch();
        }}
      />
    );
  if (!agent.data || !ledger.data || !shortfalls.data) return <PageSkeleton />;

  return (
    <AgentLedger
      agent={toAgentDetail(agent.data.data)}
      entries={ledger.data.data.map(toLedgerEntry)}
      shortfalls={groupShortfalls(shortfalls.data.data).get(id) ?? []}
    />
  );
}
