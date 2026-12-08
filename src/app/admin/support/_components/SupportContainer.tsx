"use client";

import { useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import ErrorState from "@/components/shared/ErrorState";
import { PageBody, ServerPager } from "@/components/ui";
import { pageInfo } from "@/lib/paging";
import { useGetAdminTicketsQuery, useGetSupportOwnersQuery } from "@/redux/api/supportApi";
import { toCounts, toOwners, toTicket } from "./mappers";
import { pagingFrom } from "./read-paging";
import { TicketList } from "./ticket-list";

export default function SupportContainer() {
  const params = useSearchParams();
  const paging = pagingFrom(params);
  const tickets = useGetAdminTicketsQuery(paging);
  const team = useGetSupportOwnersQuery();

  const owners = useMemo(() => toOwners(team.data?.data), [team.data]);
  const mapped = useMemo(() => {
    if (!tickets.data) return null;
    const { data, meta } = tickets.data;
    return { tickets: data.map(toTicket), counts: toCounts(meta), page: pageInfo(meta, paging, data.length) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tickets.data]);

  const meta = <PageMeta title="Support" subtitle="Requests from agencies and suppliers" />;
  if (tickets.isLoading || team.isLoading)
    return (
      <>
        {meta}
        <PageSkeleton />
      </>
    );
  if (tickets.isError || !mapped)
    return (
      <>
        {meta}
        <ErrorState error={tickets.error} onRetry={tickets.refetch} />
      </>
    );

  return (
    <>
      {meta}
      <TicketList tickets={mapped.tickets} counts={mapped.counts} owners={owners} />
      <PageBody className="pt-0">
        <ServerPager info={mapped.page} noun="tickets" />
      </PageBody>
    </>
  );
}
