"use client";

import { usePending } from "@/lib/use-pending";
import { Calendar } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import {
  Button,
  Callout,
  Field,
  FormFrame,
  Input,
  LinkButton,
  Panel,
  SelectField,
  SuccessModal,
  useToast,
} from "@/components/ui";
import { useUnsavedWarning } from "@/lib/use-unsaved-warning";
import { MILE_COST, appliesToOptions, budgetEndOptions, eur, multiplierOptions, visibilityOptions } from "../data/campaigns";

type Values = {
  name: string;
  multiplier: string;
  appliesTo: string;
  visibility: string;
  budget: string;
  onBudgetEnd: string;
  starts: string;
  ends: string;
};
type Errors = Partial<Record<"name" | "budget" | "starts" | "ends", string>>;

const empty: Values = {
  name: "",
  multiplier: "2×",
  appliesTo: appliesToOptions[0],
  visibility: visibilityOptions[0],
  budget: "",
  onBudgetEnd: budgetEndOptions[0],
  starts: "",
  ends: "",
};

const parseBudget = (text: string) => Number(text.replace(/[€,\s]/g, ""));

/** Plain-language estimate of what a budget buys. */
function budgetEstimate(budget: number, multiplier: string) {
  const miles = Math.round(budget / MILE_COST);
  const bookings = Math.round(miles / 100);
  return `About ${miles.toLocaleString("en")} extra miles — roughly ${bookings.toLocaleString("en")} bookings at €2,000 each with the ${multiplier} on top.`;
}

function validate(v: Values): Errors {
  const errors: Errors = {};
  if (!v.name.trim()) errors.name = "Enter a campaign name.";
  if (!(parseBudget(v.budget) > 0)) errors.budget = "A campaign cannot run without a budget.";
  if (!v.starts) errors.starts = "Choose a start date.";
  if (!v.ends) errors.ends = "Choose an end date.";
  else if (v.starts && v.ends < v.starts) errors.ends = "The campaign cannot end before it starts.";
  return errors;
}

export function CampaignForm() {
  const router = useRouter();
  const { toast, show } = useToast();
  const [values, setValues] = useState<Values>(empty);
  const [errors, setErrors] = useState<Errors>({});
  const [launched, setLaunched] = useState(false);
  const [saved, setSaved] = useState(false);

  const dirty = !saved && !launched && JSON.stringify(values) !== JSON.stringify(empty);
  useUnsavedWarning(dirty);

  const set = (key: keyof Values) => (e: { target: { value: string } }) => {
    setValues((v) => ({ ...v, [key]: e.target.value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const budget = parseBudget(values.budget);

  function saveDraft() {
    if (!values.name.trim()) return setErrors({ name: "Name the draft so you can find it later." });
    setSaved(true);
    show("Draft saved.");
    window.setTimeout(() => router.push("/vendor/campaigns"), 900);
  }

  const { pending, run } = usePending();
  function launch(e: FormEvent) {
    e.preventDefault();
    const next = validate(values);
    setErrors(next);
    if (Object.keys(next).length === 0) run(() => setLaunched(true));
  }

  return (
    <form onSubmit={launch} noValidate>
      <PageMeta title="New campaign" subtitle="Agents see the multiplier on your services while it runs" />
      <FormFrame
        actions={
          <>
            <LinkButton href="/vendor/campaigns" variant="secondary" size="lg">
              Cancel
            </LinkButton>
            <Button size="lg" onClick={saveDraft} disabled={saved}>
              Save as draft
            </Button>
            <Button type="submit" variant="primary" size="lg" pending={pending} disabled={saved}>
              Launch campaign
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="flex flex-col gap-4">
            <Panel title="The offer">
              <div className="flex flex-col gap-5">
                <Field label="Campaign name" error={errors.name}>
                  <Input size="lg" value={values.name} invalid={!!errors.name} onChange={set("name")} placeholder="e.g. Double miles on Emirates" />
                </Field>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <SelectField size="lg" label="Multiplier" value={values.multiplier} options={multiplierOptions.map((m) => ({ value: m, label: `${m} miles` }))} onChange={set("multiplier")} />
                  <SelectField size="lg" label="Applies to" value={values.appliesTo} options={appliesToOptions} onChange={set("appliesTo")} />
                </div>
                <SelectField size="lg" label="Who can see it" value={values.visibility} options={visibilityOptions} onChange={set("visibility")} />
              </div>
            </Panel>

            <Panel title="Budget" subtitle="You fund the extra miles — the normal 0.5% keeps running underneath">
              <div className="flex flex-col gap-5">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <Field label="Campaign budget" error={errors.budget}>
                    <Input size="lg" inputMode="decimal" value={values.budget} invalid={!!errors.budget} onChange={set("budget")} placeholder="€4,000" />
                  </Field>
                  <SelectField size="lg" label="When the budget runs out" value={values.onBudgetEnd} options={budgetEndOptions} onChange={set("onBudgetEnd")} />
                </div>
                <Field label={budget > 0 ? `What ${eur(budget)} buys` : "What your budget buys"} group>
                  <p className="rounded-xl bg-surface-alt px-4 py-3 text-[15px] leading-6 text-ink-tertiary">
                    {budget > 0 ? budgetEstimate(budget, values.multiplier) : "Enter a budget to see an estimate."}
                  </p>
                </Field>
              </div>
            </Panel>

            <Panel title="When">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <Field label="Starts" error={errors.starts}>
                  <Input size="lg" icon={Calendar} type="date" value={values.starts} invalid={!!errors.starts} onChange={set("starts")} />
                </Field>
                <Field label="Ends" error={errors.ends}>
                  <Input size="lg" icon={Calendar} type="date" value={values.ends} invalid={!!errors.ends} onChange={set("ends")} />
                </Field>
              </div>
            </Panel>
          </div>

          <div className="flex flex-col gap-4">
            <Callout tone="warning" title="A campaign without a budget cannot run">
              Set an amount before you launch. Without one the campaign stays a draft and agents never see it.
            </Callout>
            <Callout tone="info" title="Billed with your commission">
              Campaign spend appears as its own line on your monthly statement, separate from the standard commission.
            </Callout>
          </div>
        </div>
      </FormFrame>

      {launched && (
        <SuccessModal
          width={460}
          title="Campaign launched"
          body={`${values.name.trim()} is set for ${values.starts} to ${values.ends} with a ${eur(budget)} budget. Agents will see ${values.multiplier} on ${values.appliesTo.toLowerCase()}.`}
          secondary="Create another"
          onSecondary={() => {
            setValues(empty);
            setLaunched(false);
          }}
          onDone={() => router.push("/vendor/campaigns")}
        />
      )}
      {toast}
    </form>
  );
}
