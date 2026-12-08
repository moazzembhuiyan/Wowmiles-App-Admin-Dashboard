"use client";

import { useMemo } from "react";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { RouteNotFound } from "@/components/layout/route-states";
import { PageBody } from "@/components/ui";
import ErrorState from "@/components/shared/ErrorState";
import { useGetEventQuery, useGetEventRegistrationsQuery } from "@/redux/api/eventsApi";
import { isNotFound, toAttendance, toEventRow } from "@/app/admin/events/_components/mappers";
import { EventAttendance } from "./event-attendance";

export default function EventAttendanceContainer({ id }: { id: string }) {
  const event = useGetEventQuery(id);
  const registrations = useGetEventRegistrationsQuery(id);
  const row = useMemo(() => (event.data ? toEventRow(event.data.data) : null), [event.data]);
  const attendance = useMemo(() => (registrations.data ? toAttendance(registrations.data) : null), [registrations.data]);

  if (event.isLoading || registrations.isLoading) return <PageSkeleton />;
  const error = event.error ?? registrations.error;
  if (event.isError && isNotFound(event.error)) return <RouteNotFound homeHref="/admin/events" homeLabel="All events" />;
  if (error || !row || !attendance)
    return (
      <ErrorState
        error={error}
        onRetry={() => {
          void event.refetch();
          void registrations.refetch();
        }}
      />
    );

  return (
    <PageBody>
      <EventAttendance event={row} attendance={attendance} />
    </PageBody>
  );
}
