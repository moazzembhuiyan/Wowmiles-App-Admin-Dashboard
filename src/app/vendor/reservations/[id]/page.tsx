import { notFound } from "next/navigation";
import { ReservationDetail } from "@/features/vendor/reservations/components/reservation-detail";
import { getReservation } from "@/features/vendor/reservations/data/reservations";

export default async function ReservationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const reservation = getReservation(id);
  if (!reservation) notFound();
  return <ReservationDetail reservation={reservation} />;
}
