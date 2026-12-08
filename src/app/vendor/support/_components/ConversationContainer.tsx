"use client";

import { RouteNotFound } from "@/components/layout/route-states";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { useGetSupplierTicketMessagesQuery, useGetSupplierTicketQuery } from "@/redux/api/vendor/supportApi";
import { LoadFailed } from "../../_shared/LoadFailed";
import { toMessage, toRequest } from "./mappers";
import { RequestConversation } from "./request-conversation";

const isNotFound = (e: unknown) => (e as { status?: number } | undefined)?.status === 404;

export default function ConversationContainer({ id }: { id: string }) {
  const ticket = useGetSupplierTicketQuery(id);
  const thread = useGetSupplierTicketMessagesQuery(id);
  if (ticket.isLoading || thread.isLoading) return <PageSkeleton />;
  if (isNotFound(ticket.error)) return <RouteNotFound homeHref="/vendor/support" homeLabel="Back to support" />;
  if (ticket.isError || !ticket.data) return <LoadFailed error={ticket.error} onRetry={ticket.refetch} />;
  if (thread.isError || !thread.data) return <LoadFailed error={thread.error} onRetry={thread.refetch} />;
  return <RequestConversation request={toRequest(ticket.data.data)} messages={thread.data.data.map(toMessage)} />;
}
