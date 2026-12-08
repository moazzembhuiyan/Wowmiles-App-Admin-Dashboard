"use client";

import { useMemo } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { RouteNotFound } from "@/components/layout/route-states";
import ErrorState from "@/components/shared/ErrorState";
import { useGetAdminTicketQuery, useGetSupportOwnersQuery, useGetTicketMessagesQuery } from "@/redux/api/supportApi";
import { toMessage, toOwners, toTicket } from "../../_components/mappers";
import { TicketDetail } from "./ticket-detail";

export default function TicketDetailContainer({ id }: { id: string }) {
  const ticketQuery = useGetAdminTicketQuery(id);
  const messagesQuery = useGetTicketMessagesQuery(id);
  const team = useGetSupportOwnersQuery();

  const ticket = useMemo(() => (ticketQuery.data ? toTicket(ticketQuery.data.data) : null), [ticketQuery.data]);
  const messages = useMemo(() => (messagesQuery.data?.data ?? []).map(toMessage), [messagesQuery.data]);
  const owners = useMemo(() => toOwners(team.data?.data), [team.data]);

  if (ticketQuery.isLoading || messagesQuery.isLoading || team.isLoading) return <PageSkeleton />;
  const error = ticketQuery.error ?? messagesQuery.error;
  if (error && typeof error === "object" && "status" in error && (error.status === 404 || error.status === 400))
    return <RouteNotFound homeHref="/admin/support" homeLabel="Back to support" />;
  if (error || !ticket)
    return (
      <ErrorState
        error={error}
        onRetry={() => {
          ticketQuery.refetch();
          messagesQuery.refetch();
        }}
      />
    );

  return (
    <>
      <PageMeta title={ticket.subject} subtitle={`${ticket.ref} · ${ticket.from} · raised ${ticket.raised}`} />
      <TicketDetail ticket={ticket} messages={messages} owners={owners} />
    </>
  );
}
