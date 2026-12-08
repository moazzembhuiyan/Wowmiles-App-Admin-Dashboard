import type { Metadata } from "next";
import { CheckInContainer } from "../../_components/containers";

export const metadata: Metadata = { title: "Event check-in" };

/** The `id` in this route is the event id. */
export default async function CheckInPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CheckInContainer eventId={id} />;
}
