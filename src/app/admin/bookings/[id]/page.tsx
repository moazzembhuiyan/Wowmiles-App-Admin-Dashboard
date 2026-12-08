import type { Metadata } from "next";
import BookingDetailContainer from "../_components/BookingDetailContainer";

export const metadata: Metadata = { title: "Reservation" };

export default async function BookingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <BookingDetailContainer id={id} />;
}
