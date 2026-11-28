import type { Metadata } from "next";
import { BookingList } from "@/features/admin/bookings/components/booking-list";
import { PageMeta } from "@/components/layout/page-meta";

export const metadata: Metadata = { title: "Reservations" };

export default function BookingsPage() {
  return (
    <>
      <PageMeta
        title="Reservations"
        subtitle="Suppliers verify their own bookings — you step in when they do not"
      />
      <BookingList />
    </>
  );
}
