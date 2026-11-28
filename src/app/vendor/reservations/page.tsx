import type { Metadata } from "next";
import { PageMeta } from "@/components/layout/page-meta";
import { ReservationList } from "@/features/vendor/reservations/components/reservation-list";

export const metadata: Metadata = { title: "Reservations" };

export default function ReservationsPage() {
  return (
    <>
      <PageMeta title="Reservations" subtitle="Agents book on your own site, then register it here for miles" />
      <ReservationList />
    </>
  );
}
