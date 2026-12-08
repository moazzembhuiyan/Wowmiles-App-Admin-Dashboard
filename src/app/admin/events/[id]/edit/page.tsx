import type { Metadata } from "next";
import EventFormContainer from "../../_components/EventFormContainer";

export const metadata: Metadata = { title: "Edit event" };

export default async function EditEventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EventFormContainer id={id} />;
}
