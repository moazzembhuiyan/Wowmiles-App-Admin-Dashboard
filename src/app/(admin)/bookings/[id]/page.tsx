import { notFound } from "next/navigation";
import { getBooking } from "@/features/admin/bookings/api";
import { BookingDetail } from "@/features/admin/bookings/components/booking-detail";

export default async function BookingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const booking = await getBooking(id);
  if (!booking) notFound();
  return <BookingDetail booking={booking} />;
}
