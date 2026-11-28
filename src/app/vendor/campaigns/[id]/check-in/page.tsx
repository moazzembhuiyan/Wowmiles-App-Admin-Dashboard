import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CheckInFlow } from "@/features/vendor/campaigns/components/check-in-flow";
import { events, getEvent } from "@/features/vendor/campaigns/data/events";

export const metadata: Metadata = { title: "Event check-in" };

export function generateStaticParams() {
  return events.map((e) => ({ id: e.id }));
}

export default async function CheckInPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = getEvent(id);
  if (!event) notFound();
  return <CheckInFlow event={event} />;
}
