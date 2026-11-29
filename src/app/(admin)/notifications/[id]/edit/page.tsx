import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageMeta } from "@/components/layout/page-meta";
import { getAnnouncementForEdit } from "@/features/admin/notifications/api";
import { ComposeForm } from "@/features/admin/notifications/components/compose-form";

export const metadata: Metadata = { title: "Edit announcement" };

export default async function EditAnnouncementPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const initial = await getAnnouncementForEdit(id);
  if (!initial) notFound();
  return (
    <>
      <PageMeta title="Edit announcement" subtitle={initial.status === "draft" ? "Finish the draft, then save or send it" : "Change what is scheduled to go out"} />
      <ComposeForm initial={initial} />
    </>
  );
}
