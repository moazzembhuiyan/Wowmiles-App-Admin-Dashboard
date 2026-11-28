"use client";

import { useState } from "react";
import { ArrowLeftRight, Download, FileText, MessageCircle } from "lucide-react";
import { PageMeta } from "@/components/layout/page-meta";
import { Button, Callout, FormFrame, LinkButton, SplitLayout, StatCard, useToast } from "@/components/ui";
import { formatEur } from "@/lib/format-eur";
import { CURRENT_PLAN_ID, PLANS, RENEWAL_DATE, type Plan } from "../data/subscription";
import { PlanChangeDialog, type PlanChange } from "./plan-change-dialog";
import { PlanAside, PlanMain } from "./plan-panels";

export function SubscriptionOverview() {
  const { toast, show } = useToast();
  const [plan, setPlan] = useState<Plan>(() => PLANS.find((p) => p.id === CURRENT_PLAN_ID) ?? PLANS[0]);
  const [scheduled, setScheduled] = useState<Plan | null>(null);
  const [changing, setChanging] = useState(false);

  function applyChange({ plan: next, kind }: PlanChange) {
    setChanging(false);
    if (kind === "upgrade") {
      setPlan(next);
      setScheduled(null);
      show(`Upgraded to ${next.name}`);
    } else {
      setScheduled(next);
      show(`Downgrade to ${next.name} scheduled`);
    }
  }

  const actions = (
    <>
      <Button onClick={() => setChanging(true)}>
        <ArrowLeftRight size={16} />
        <span className="hidden sm:inline">Change plan</span>
      </Button>
      <LinkButton href="/vendor/subscription/invoices">
        <FileText size={16} />
        <span className="hidden sm:inline">View invoices</span>
      </LinkButton>
    </>
  );

  const footer = (
    <>
      <Button onClick={() => show("Agreement downloading")}>
        <Download size={16} /> Download agreement
      </Button>
      <LinkButton href="/vendor/support">
        <MessageCircle size={16} /> Ask Beverly about my plan
      </LinkButton>
    </>
  );

  return (
    <>
      <PageMeta
        title="Subscription"
        subtitle="Your yearly fee for being on WowMiles — separate from your commission"
        actions={actions}
      />
      <FormFrame actions={footer}>
        <div className="flex flex-col gap-5">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Plan" value={plan.name} sub="Negotiated with Beverly" />
            <StatCard label="Annual fee" value={formatEur(plan.fee)} sub="Waived for year one" />
            <StatCard label="Renews" value={RENEWAL_DATE} sub="In 54 days" />
            <StatCard label="Status" value="Active" sub="All services bookable" />
          </div>
          {scheduled && (
            <Callout tone="warning" title="Downgrade scheduled">
              <p>
                You move to {scheduled.name} ({formatEur(scheduled.fee)} a year) on {RENEWAL_DATE}.
              </p>
              <button
                type="button"
                onClick={() => {
                  setScheduled(null);
                  show("Downgrade cancelled");
                }}
                className="mt-2 font-semibold underline"
              >
                Keep {plan.name}
              </button>
            </Callout>
          )}
          <SplitLayout aside={<PlanAside />}>
            <PlanMain />
          </SplitLayout>
        </div>
      </FormFrame>
      {changing && <PlanChangeDialog current={plan} onClose={() => setChanging(false)} onConfirm={applyChange} />}
      {toast}
    </>
  );
}
