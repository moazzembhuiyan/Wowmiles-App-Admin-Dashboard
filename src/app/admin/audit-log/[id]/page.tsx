import type { Metadata } from "next";
import AuditEntryContainer from "../_components/AuditEntryContainer";

export const metadata: Metadata = { title: "Audit entry" };

export default async function AuditEntryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AuditEntryContainer id={id} />;
}
