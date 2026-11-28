import { notFound } from "next/navigation";
import { BookingDetail } from "@/features/admin/bookings/components/booking-detail";
import { getBooking } from "@/features/admin/bookings/data/booking";

export default async function BookingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const booking = getBooking(id);
  if (!booking) notFound();
  return <BookingDetail booking={booking} />;
}
