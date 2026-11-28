import { PageBody } from "@/components/ui";
import { getAttendance, getEvent } from "@/features/admin/events/api";
import { EventAttendance } from "@/features/admin/events/components/event-attendance";

export default async function EventAttendancePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [event, attendance] = await Promise.all([getEvent(id), getAttendance(id)]);

  return (
    <PageBody>
      <EventAttendance event={event} attendance={attendance} />
    </PageBody>
  );
}
