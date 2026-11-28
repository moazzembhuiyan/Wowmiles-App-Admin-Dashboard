import { notFound } from "next/navigation";
import { PageMeta } from "@/components/layout/page-meta";
import { PlanEditor } from "@/features/admin/finance/components/plan-editor";
import { plans } from "@/features/admin/finance/data/finance";

export default async function PlanPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const plan = plans.find((p) => p.id === id);
  if (!plan) notFound();
  return (
    <>
      <PageMeta title={plan.name} subtitle={`Subscription plan · ${plan.suppliers} suppliers on this plan`} />
      <PlanEditor plan={plan} />
    </>
  );
}
