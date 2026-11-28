import { notFound } from "next/navigation";
import { getReservation } from "@/features/vendor/reservations/api";
import { ReservationDetail } from "@/features/vendor/reservations/components/reservation-detail";

export default async function ReservationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const reservation = await getReservation(id);
  if (!reservation) notFound();
  return <ReservationDetail reservation={reservation} />;
}
