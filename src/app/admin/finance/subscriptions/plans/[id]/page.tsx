import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageMeta } from "@/components/layout/page-meta";
import { plans } from "../../../_data/finance";
import { PlanEditor } from "../../../_components/plan-editor";
import { SampleDataNote } from "../../../_components/SampleDataNote";

export const metadata: Metadata = { title: "Subscription plan" };

/** Sample data only: there is no plans endpoint yet. */
export default async function PlanPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const plan = plans.find((p) => p.id === id);
  if (!plan) notFound();
  return (
    <>
      <PageMeta title={plan.name} subtitle={`Subscription plan · ${plan.suppliers} suppliers on this plan`} />
      <SampleDataNote />
      <PlanEditor plan={plan} />
    </>
  );
}
