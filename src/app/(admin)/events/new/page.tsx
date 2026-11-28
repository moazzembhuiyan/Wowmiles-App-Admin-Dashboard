import { PageMeta } from "@/components/layout/page-meta";
import { NewEventForm } from "@/features/admin/events/components/new-event-form";

export default function NewEventPage() {
  return (
    <>
      <PageMeta title="New event" subtitle="Set the budget and the miles agents can earn" />
      <NewEventForm />
    </>
  );
}
