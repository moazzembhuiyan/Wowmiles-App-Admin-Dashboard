"use client";

import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import ErrorState from "@/components/shared/ErrorState";
import { PageBody, ServerPager } from "@/components/ui";
import { pageInfo, type PageParams } from "@/lib/paging";
import { useGetBookingClaimsQuery, useGetBookingSupplierOptionsQuery } from "@/redux/api/bookingsApi";
import { useGetAdminCountsQuery } from "@/redux/api/dashboardApi";
import { BookingList } from "./booking-list";
import { bookingTabCounts, reversalsToProcess, toBooking } from "./mappers";
import { BOOKING_TABS, isBookingTab, type BookingTab } from "./types";

const ORDER = Object.keys(BOOKING_TABS) as BookingTab[];

/** First tab with something in it, unless the URL names one. */
function defaultTab(meta: Record<string, unknown> | undefined): BookingTab {
  const { counts } = bookingTabCounts(meta);
  const byTab: Record<BookingTab, number> = {
    overdue: counts.Overdue,
    awaiting: counts["Awaiting supplier"],
    confirmed: counts.Confirmed,
  };
  return ORDER.find((t) => byTab[t] > 0) ?? ORDER[0];
}

export default function BookingsContainer({
  paging,
  tab: requested,
  supplier,
}: {
  paging: PageParams;
  tab?: string;
  supplier?: string;
}) {
  const explicit = isBookingTab(requested) ? requested : undefined;
  // Without an explicit tab, the first tab's answer carries every tab's count and picks the default.
  const probe = useGetBookingClaimsQuery({ ...paging, tab: ORDER[0], supplier }, { skip: !!explicit });
  const tab = explicit ?? (probe.data ? defaultTab(probe.data.meta) : undefined);
  const list = useGetBookingClaimsQuery({ ...paging, tab: tab ?? ORDER[0], supplier }, { skip: !tab });
  const counts = useGetAdminCountsQuery();
  const suppliers = useGetBookingSupplierOptionsQuery();

  const failed = probe.error ?? list.error;
  const meta = (
    <PageMeta title="Reservations" subtitle="Suppliers verify their own bookings — you step in when they do not" />
  );

  if (failed)
    return (
      <>
        {meta}
        <ErrorState error={failed} onRetry={() => (probe.error ? probe.refetch() : list.refetch())} />
      </>
    );
  if (!tab || !list.data)
    return (
      <>
        {meta}
        <PageSkeleton />
      </>
    );

  const { data, meta: pageMeta } = list.data;
  const { counts: tabCounts, appeals } = bookingTabCounts(pageMeta);
  const options = (suppliers.data?.data ?? [])
    .map((s) => ({ id: s.id ?? s._id ?? "", name: s.name }))
    .filter((s) => s.id && s.name);

  return (
    <>
      {meta}
      <BookingList
        tab={tab}
        bookings={data.map(toBooking)}
        counts={tabCounts}
        appeals={appeals}
        reversals={reversalsToProcess(counts.data?.data)}
        suppliers={options}
        supplier={supplier}
      />
      <PageBody className="pt-0">
        <ServerPager
          info={pageInfo(pageMeta, paging, data.length)}
          noun={tab === "confirmed" ? "confirmed reservations" : "open reservations"}
        />
      </PageBody>
    </>
  );
}
