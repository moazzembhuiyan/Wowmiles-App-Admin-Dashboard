import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageMeta } from "@/components/layout/page-meta";
import { StatementDetail } from "@/features/vendor/commissions/components/statement-detail";
import { findStatement } from "@/features/vendor/commissions/data/statements";

export const metadata: Metadata = { title: "Statement" };

export default async function StatementPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const statement = findStatement(id);
  if (!statement) notFound();

  return (
    <>
      <PageMeta title={statement.period} subtitle={`${statement.reference} · due ${statement.dueDate}`} />
      <StatementDetail statement={statement} />
    </>
  );
}
