import { notFound } from "next/navigation";
import { AuditEntryView } from "@/features/admin/audit/components/audit-entry-view";
import { getAuditEntry } from "@/features/admin/audit/data/audit";

export default async function AuditEntryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const entry = getAuditEntry(id);
  if (!entry) notFound();
  return <AuditEntryView entry={entry} />;
}
