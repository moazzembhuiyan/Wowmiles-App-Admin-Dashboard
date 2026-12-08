"use client";

import { Calendar } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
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
import { ALL_SERVICES, MILE_COST, eur, multiplierOptions, type Campaign } from "./campaigns";
import { useCampaignActions, type CampaignInput } from "./use-campaign-actions";

type Values = {
  name: string;
  multiplier: string;
  appliesTo: string;
  budget: string;
  starts: string;
  ends: string;
};
type Errors = Partial<Record<"name" | "budget" | "starts" | "ends", string>>;

const empty: Values = {
  name: "",
  multiplier: "2×",
  appliesTo: ALL_SERVICES,
  budget: "",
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
  if (!(parseBudget(v.budget) >= 50)) errors.budget = "A campaign needs a budget of at least €50.";
  if (!v.starts) errors.starts = "Choose a start date.";
  if (!v.ends) errors.ends = "Choose an end date.";
  else if (v.starts && v.ends < v.starts) errors.ends = "The end date must be on or after the start date.";
  return errors;
}

/** A draft may leave fields empty, but whatever is filled in must still be valid. */
function validateDraft(v: Values): Errors {
  const errors: Errors = {};
  if (!v.name.trim()) errors.name = "Name the draft so you can find it later.";
  if (v.budget.trim() && !(parseBudget(v.budget) >= 50)) errors.budget = "A campaign needs a budget of at least €50.";
  if (v.starts && v.ends && v.ends < v.starts) errors.ends = "The end date must be on or after the start date.";
  return errors;
}

const initialValues = (c?: Campaign): Values =>
  c
    ? {
        name: c.name,
        multiplier: `${c.multiplierValue}×`,
        appliesTo: c.serviceIds.length === 0 ? ALL_SERVICES : "",
        budget: c.budget ? String(c.budget) : "",
        starts: c.startsOn,
        ends: c.endsOn,
      }
    : empty;

export function CampaignForm({ services, campaign }: { services: { id: string; name: string }[]; campaign?: Campaign }) {
  const { launchCampaign, saveCampaign } = useCampaignActions();
  const start = initialValues(campaign);
  const keptServices = campaign && campaign.serviceIds.length > 1 ? `${campaign.serviceIds.length} services (current)` : null;
  const router = useRouter();
  const { toast, show } = useToast();
  const [values, setValues] = useState<Values>(() => {
    if (!campaign) return empty;
    const one = campaign.serviceIds.length === 1 ? services.find((x) => x.id === campaign.serviceIds[0])?.name : undefined;
    return { ...start, appliesTo: keptServices ?? one ?? ALL_SERVICES };
  });
  const [errors, setErrors] = useState<Errors>({});
  const [launched, setLaunched] = useState(false);
  const [saved, setSaved] = useState(false);
  const [createdId, setCreatedId] = useState<string | null>(campaign?.id ?? null);
  // One key for this launch intent; a retry after a failure reuses it.
  const [launchKey, setLaunchKey] = useState(() => crypto.randomUUID());
  const [pending, startTransition] = useTransition();

  const dirty = !saved && !launched && JSON.stringify(values) !== JSON.stringify(campaign ? { ...start, appliesTo: values.appliesTo } : empty);
  useUnsavedWarning(dirty);

  const set = (key: keyof Values) => (e: { target: { value: string } }) => {
    setValues((v) => ({ ...v, [key]: e.target.value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const budget = parseBudget(values.budget);

  const input = (): CampaignInput => ({
    title: values.name,
    multiplier: parseFloat(values.multiplier),
    services: keptServices && values.appliesTo === keptServices ? (campaign?.serviceIds ?? []) : services.filter((x) => x.name === values.appliesTo).map((x) => x.id),
    budgetEur: budget > 0 ? budget : null,
    startsOn: values.starts,
    endsOn: values.ends,
  });

  function saveDraft() {
    const next = validateDraft(values);
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    startTransition(async () => {
      const result = await saveCampaign(createdId, input());
      if (!result.ok) return show(result.error);
      setCreatedId(result.data);
      setSaved(true);
      show("Draft saved.");
      window.setTimeout(() => router.push("/vendor/campaigns"), 900);
    });
  }

  function launch(e: FormEvent) {
    e.preventDefault();
    const next = validate(values);
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    startTransition(async () => {
      const saved = await saveCampaign(createdId, input());
      if (!saved.ok) return show(saved.error);
      setCreatedId(saved.data);
      const result = await launchCampaign(saved.data, launchKey);
      if (!result.ok) return show(`${result.error} The campaign was kept as a draft.`);
      setLaunched(true);
    });
  }

  return (
    <form onSubmit={launch} noValidate>
      <PageMeta title={campaign ? "Edit campaign" : "New campaign"} subtitle="Agents see the multiplier on your services while it runs" />
      <FormFrame
        actions={
          <>
            <LinkButton href="/vendor/campaigns" variant="secondary" size="lg">
              Cancel
            </LinkButton>
            <Button size="lg" onClick={saveDraft} disabled={saved || pending}>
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
                  <SelectField size="lg" label="Multiplier" value={values.multiplier} options={(multiplierOptions.includes(values.multiplier) ? multiplierOptions : [values.multiplier, ...multiplierOptions]).map((m) => ({ value: m, label: `${m} miles` }))} onChange={set("multiplier")} />
                  <SelectField size="lg" label="Applies to" value={values.appliesTo} options={[ALL_SERVICES, ...(keptServices ? [keptServices] : []), ...services.map((x) => x.name)]} onChange={set("appliesTo")} />
                </div>
              </div>
            </Panel>

            <Panel title="Budget" subtitle="You fund the extra miles — the normal rate keeps running underneath">
              <div className="flex flex-col gap-5">
                <Field label="Campaign budget" hint="The campaign stops when the budget runs out" error={errors.budget}>
                  <Input size="lg" inputMode="decimal" value={values.budget} invalid={!!errors.budget} onChange={set("budget")} placeholder="€4,000" />
                </Field>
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
            <Callout tone="neutral" title="Needs an active contract">
              Launching goes live straight away when your partner contract is active. Otherwise the launch is refused and the campaign stays a draft.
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
          body={`${values.name.trim()} is set for ${values.starts} to ${values.ends} with a ${eur(budget)} budget. Agents will see ${values.multiplier} on ${values.appliesTo.toLowerCase()} once it starts.`}
          secondary="Create another"
          onSecondary={() => {
            setValues(empty);
            setCreatedId(null);
            setLaunchKey(crypto.randomUUID());
            setLaunched(false);
          }}
          onDone={() => router.push("/vendor/campaigns")}
        />
      )}
      {toast}
    </form>
  );
}
