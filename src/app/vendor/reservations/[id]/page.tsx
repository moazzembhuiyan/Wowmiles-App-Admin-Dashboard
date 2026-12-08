import type { Metadata } from "next";
import { ReservationDetailContainer } from "../_components/ReservationDetailContainer";

export const metadata: Metadata = { title: "Reservation" };

export default async function ReservationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ReservationDetailContainer id={decodeURIComponent(id)} />;
}
