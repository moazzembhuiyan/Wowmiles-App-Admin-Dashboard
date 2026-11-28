import { notFound } from "next/navigation";
import { PageBody } from "@/components/ui";
import { EventAttendance } from "@/features/admin/events/components/event-attendance";
import { events } from "@/features/admin/events/data/events";

export default async function EventAttendancePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = events.find((e) => e.id === id);
  if (!event) notFound();

  return (
    <PageBody>
      <EventAttendance event={event} />
    </PageBody>
  );
}
