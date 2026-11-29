import { PageMeta } from "@/components/layout/page-meta";
import { listPartnerOptions } from "@/features/admin/vendors/options";
import { NewEventForm } from "@/features/admin/events/components/new-event-form";

export default async function NewEventPage() {
  const partners = await listPartnerOptions().catch(() => []);
  return (
    <>
      <PageMeta title="New event" subtitle="Set the budget and the miles agents can earn" />
      <NewEventForm partners={partners} />
    </>
  );
}
