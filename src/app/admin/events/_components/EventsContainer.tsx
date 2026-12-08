"use client";

import { Plus } from "lucide-react";
import { useMemo } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { LinkButton, PageBody, ServerPager } from "@/components/ui";
import ErrorState from "@/components/shared/ErrorState";
import { Can } from "@/hooks/can";
import { pageInfo, PAGE_LIMIT } from "@/lib/paging";
import { useGetAdminEventsQuery } from "@/redux/api/eventsApi";
import { EventsList } from "./events-list";
import { eventList } from "./mappers";

export default function EventsContainer({ page, searchTerm }: { page: number; searchTerm?: string }) {
  const { currentData, isError, error, refetch } = useGetAdminEventsQuery({ page, limit: PAGE_LIMIT, searchTerm });
  const list = useMemo(() => (currentData ? eventList(currentData) : null), [currentData]);

  return (
    <>
      <PageMeta
        title="Events"
        subtitle="Campaigns, budgets and miles awarded"
        actions={
          <Can permission="events.write">
            <LinkButton href="/admin/events/new">
              <Plus size={16} /> <span className="hidden sm:inline">New event</span>
            </LinkButton>
          </Can>
        }
      />
      {isError ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : !list || !currentData ? (
        <PageSkeleton />
      ) : (
        <PageBody>
          <EventsList rows={list.rows} kpis={list.kpis} />
          <ServerPager info={pageInfo(currentData.meta, { page, limit: PAGE_LIMIT }, currentData.data.length)} noun="events" />
        </PageBody>
      )}
    </>
  );
}
