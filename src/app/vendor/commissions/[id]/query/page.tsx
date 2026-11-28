import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageMeta } from "@/components/layout/page-meta";
import { QueryForm } from "@/features/vendor/commissions/components/query-form";
import { findStatement } from "@/features/vendor/commissions/data/statements";

export const metadata: Metadata = { title: "Raise a query" };

export default async function RaiseQueryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const statement = findStatement(id);
  if (!statement || statement.status === "running") notFound();

  return (
    <>
      <PageMeta title="Raise a query" subtitle={`On statement ${statement.reference} · ${statement.period}`} />
      <QueryForm statement={statement} />
    </>
  );
}
