import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageBody, ServerPager } from "@/components/ui";
import { loadWithDefaultTab, readParam, readPaging, type SearchParams } from "@/lib/paging";
import { listBookings } from "@/features/admin/bookings/api";
import { BOOKING_TABS, isBookingTab, type BookingTab } from "@/features/admin/bookings/types";
import { BookingList } from "@/features/admin/bookings/components/booking-list";
import { listPartnerOptions } from "@/features/admin/vendors/options";
import { PageMeta } from "@/components/layout/page-meta";

export const metadata: Metadata = { title: "Reservations" };

const ORDER = Object.keys(BOOKING_TABS) as BookingTab[];

export default async function BookingsPage({ searchParams }: { searchParams: SearchParams }) {
  const requested = await readParam(searchParams, "tab");
  if (requested === "appeals" || requested === "reversals") redirect(`/bookings/${requested}`);
  const paging = await readPaging(searchParams);
  const supplier = await readParam(searchParams, "supplier");
  const [{ tab, result: queue }, suppliers] = await Promise.all([
    loadWithDefaultTab(
      requested,
      ORDER,
      isBookingTab,
      (t) => listBookings(paging, t, supplier),
      (r) => ({ overdue: r.counts.Overdue, awaiting: r.counts["Awaiting supplier"], confirmed: r.counts.Confirmed }),
    ),
    listPartnerOptions().catch(() => []),
  ]);
  return (
    <>
      <PageMeta
        title="Reservations"
        subtitle="Suppliers verify their own bookings — you step in when they do not"
      />
      <BookingList
        tab={tab}
        bookings={queue.bookings}
        counts={queue.counts}
        appeals={queue.appeals}
        reversals={queue.reversals}
        suppliers={suppliers.map((s) => ({ id: s.id, name: s.name }))}
        supplier={supplier}
      />
      <PageBody className="pt-0">
        <ServerPager info={queue.page} noun={tab === "confirmed" ? "confirmed reservations" : "open reservations"} />
      </PageBody>
    </>
  );
}
