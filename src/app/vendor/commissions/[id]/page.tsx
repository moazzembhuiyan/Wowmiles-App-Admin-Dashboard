import type { Metadata } from "next";
import { PageMeta } from "@/components/layout/page-meta";
import { StatementDetail } from "@/features/vendor/commissions/components/statement-detail";
import { getStatement } from "@/features/vendor/commissions/api";

export const metadata: Metadata = { title: "Statement" };

export default async function StatementPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const statement = await getStatement(id);

  return (
    <>
      <PageMeta title={statement.period} subtitle={`${statement.reference} · due ${statement.dueDate}`} />
      <StatementDetail statement={statement} />
    </>
  );
}
