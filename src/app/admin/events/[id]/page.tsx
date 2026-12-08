import type { Metadata } from "next";
import EventAttendanceContainer from "./_components/EventAttendanceContainer";

export const metadata: Metadata = { title: "Event" };

export default async function EventAttendancePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EventAttendanceContainer id={id} />;
}
