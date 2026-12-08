import type { Metadata } from "next";
import EventFormContainer from "../_components/EventFormContainer";

export const metadata: Metadata = { title: "New event" };

export default function NewEventPage() {
  return <EventFormContainer />;
}
