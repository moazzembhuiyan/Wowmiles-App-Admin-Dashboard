import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCheckInEvent } from "@/features/vendor/campaigns/api";
import { CheckInFlow } from "@/features/vendor/campaigns/components/check-in-flow";

export const metadata: Metadata = { title: "Event check-in" };

/** The `id` in this route is the event id. */
export default async function CheckInPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = await getCheckInEvent(id);
  if (!event) notFound();
  return <CheckInFlow event={event} />;
}
