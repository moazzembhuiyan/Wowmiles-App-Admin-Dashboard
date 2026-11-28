"use client";

import Link from "next/link";
import { useState } from "react";
import { Button, Callout, Card, Field, FormCard, FormFrame, Input, Pill, SelectField, buttonClass, useToast } from "@/components/ui";
import { launchOffers, planCategories, planIncludes, type Plan } from "@/features/admin/finance/data/finance";

function PlanIncludes() {
  return (
    <Card>
      <h2 className="px-5 py-[18px] text-[18px] font-semibold leading-[26px] tracking-[-0.108px] text-ink">What the fee includes</h2>
      <ul>
        {planIncludes.map((i) => (
          <li key={i.label} className="flex items-center justify-between gap-3 border-t border-hairline px-5 py-3">
            <span className="text-[16px] font-medium leading-6 text-ink">{i.label}</span>
            <Pill tone={i.included ? "success" : "neutral"} dot={false}>
              {i.included ? "Included" : "Quoted separately"}
            </Pill>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function PlanEditor({ plan }: { plan: Plan }) {
  const [name, setName] = useState(plan.name);
  const [category, setCategory] = useState(plan.category);
  const [visibility, setVisibility] = useState(plan.visibility);
  const [price, setPrice] = useState(plan.price);
  const [type, setType] = useState(plan.planType);
  const [offer, setOffer] = useState("First year free");
  const [rate, setRate] = useState(plan.rate);
  const [error, setError] = useState("");
  const { toast, show } = useToast();

  const save = () => {
    if (!name.trim()) return setError("Give the plan a name");
    setError("");
    show("Plan saved");
  };

  return (
    <FormFrame
      actions={
        <>
          <Link href="/finance/subscriptions" className={buttonClass({ size: "lg" })}>
            Cancel
          </Link>
          <Button size="lg" variant="primary" onClick={save}>
            Save plan
          </Button>
        </>
      }
    >
      <div className="flex flex-col items-start gap-5 lg:flex-row">
        <div className="flex w-full min-w-0 flex-col gap-4 lg:flex-1">
          <FormCard title="Plan" subtitle="How it appears when a supplier signs up">
            <Field label="Plan name" error={error}>
              <Input size="lg" invalid={!!error} value={name} onChange={(e) => setName(e.target.value)} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField size="lg" label="Category" options={planCategories} value={category} onChange={(e) => setCategory(e.target.value)} />
              <SelectField size="lg" label="Visibility" options={["Public", "Invite only"]} value={visibility} onChange={(e) => setVisibility(e.target.value)} />
            </div>
          </FormCard>
          <FormCard title="Pricing">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="List price">
                <Input size="lg" value={price} onChange={(e) => setPrice(e.target.value)} />
              </Field>
              <SelectField size="lg" label="Plan type" options={["Paid", "Free"]} value={type} onChange={(e) => setType(e.target.value)} />
              <SelectField size="lg" label="Launch offer" options={launchOffers} value={offer} onChange={(e) => setOffer(e.target.value)} />
              <Field label="Then renews at">
                <Input size="lg" value={type === "Free" ? "€0" : price} disabled readOnly className="bg-surface-alt text-ink-tertiary" />
              </Field>
            </div>
            <Field label="Commission rate" hint="75% of this funds agent miles, 25% is Beverly's">
              <Input size="lg" value={rate} onChange={(e) => setRate(e.target.value)} />
            </Field>
          </FormCard>
        </div>
        <div className="flex w-full flex-col gap-4 lg:w-[340px] lg:shrink-0">
          <PlanIncludes />
          <Callout tone="info" title="The fee is not the miles budget">
            A launch offer waives the subscription only. Booking commission and campaign budgets are still charged in
            full.
          </Callout>
        </div>
      </div>
      {toast}
    </FormFrame>
  );
}
