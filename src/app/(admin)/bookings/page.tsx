import type { Metadata } from "next";
import { PageBody, ServerPager } from "@/components/ui";
import { readParam, readPaging, type SearchParams } from "@/lib/paging";
import { listBookings } from "@/features/admin/bookings/api";
import { toBookingTab } from "@/features/admin/bookings/types";
import { BookingList } from "@/features/admin/bookings/components/booking-list";
import { PageMeta } from "@/components/layout/page-meta";

export const metadata: Metadata = { title: "Reservations" };

export default async function BookingsPage({ searchParams }: { searchParams: SearchParams }) {
  const tab = toBookingTab(await readParam(searchParams, "tab"));
  const queue = await listBookings(await readPaging(searchParams), tab);
  return (
    <>
      <PageMeta
        title="Reservations"
        subtitle="Suppliers verify their own bookings — you step in when they do not"
      />
      <BookingList tab={tab} bookings={queue.bookings} counts={queue.counts} appeals={queue.appeals} />
      <PageBody className="pt-0">
        <ServerPager info={queue.page} noun={tab === "confirmed" ? "confirmed reservations" : "open reservations"} />
      </PageBody>
    </>
  );
}
