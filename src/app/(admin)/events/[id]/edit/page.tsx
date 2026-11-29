import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageMeta } from "@/components/layout/page-meta";
import { getEventForEdit } from "@/features/admin/events/api";
import { listPartnerOptions } from "@/features/admin/vendors/options";
import { NewEventForm } from "@/features/admin/events/components/new-event-form";

export const metadata: Metadata = { title: "Edit event" };

export default async function EditEventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = await getEventForEdit(id);
  if (!event) notFound();
  const partners = await listPartnerOptions().catch(() => []);

  return (
    <>
      <PageMeta title="Edit event" subtitle={event.name} />
      <NewEventForm initial={event} partners={partners} />
    </>
  );
}
