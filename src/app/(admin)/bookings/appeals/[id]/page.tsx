import { notFound } from "next/navigation";
import { AppealReview } from "@/features/admin/bookings/components/appeal-review";
import { appeals } from "@/features/admin/bookings/data/booking";

export default async function AppealPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const appeal = appeals.find((a) => a.id === id);
  if (!appeal) notFound();
  return <AppealReview appeal={appeal} />;
}
