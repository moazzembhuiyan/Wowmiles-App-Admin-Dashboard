"use client";

import { useMemo } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { RouteNotFound } from "@/components/layout/route-states";
import ErrorState from "@/components/shared/ErrorState";
import { useGetEventQuery } from "@/redux/api/eventsApi";
import { toPartnerOptions, useGetVendorPartnerOptionsQuery } from "@/redux/api/vendorsApi";
import { isNotFound, toEventForm } from "./mappers";
import { NewEventForm } from "./new-event-form";

/** New event when `id` is absent, otherwise the edit form for that event. */
export default function EventFormContainer({ id }: { id?: string }) {
  // A failed sponsor list falls back to no options, as before.
  const sponsors = useGetVendorPartnerOptionsQuery();
  const event = useGetEventQuery(id ?? "", { skip: !id });
  const initial = useMemo(() => (event.data ? toEventForm(event.data.data) : undefined), [event.data]);

  if (sponsors.isLoading || event.isLoading) return <PageSkeleton />;
  const partners = toPartnerOptions(sponsors.data?.data);

  if (!id)
    return (
      <>
        <PageMeta title="New event" subtitle="Set the budget and the miles agents can earn" />
        <NewEventForm partners={partners} />
      </>
    );

  if (event.isError && isNotFound(event.error)) return <RouteNotFound homeHref="/admin/events" homeLabel="All events" />;
  if (event.isError || !initial) return <ErrorState error={event.error} onRetry={event.refetch} />;
  return (
    <>
      <PageMeta title="Edit event" subtitle={initial.name} />
      <NewEventForm key={initial.id} initial={initial} partners={partners} />
    </>
  );
}
