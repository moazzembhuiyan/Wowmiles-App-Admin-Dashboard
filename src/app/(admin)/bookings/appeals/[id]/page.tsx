import { notFound } from "next/navigation";
import { getAppeal } from "@/features/admin/bookings/api";
import { AppealReview } from "@/features/admin/bookings/components/appeal-review";

export default async function AppealPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const appeal = await getAppeal(id);
  if (!appeal) notFound();
  return <AppealReview appeal={appeal} />;
}
