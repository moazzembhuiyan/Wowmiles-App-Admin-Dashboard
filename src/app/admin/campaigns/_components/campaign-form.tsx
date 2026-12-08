"use client";

import { useTransition } from "react";
import { Calendar } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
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
  Textarea,
} from "@/components/ui";
import { useCampaignActions } from "./actions";
import type { VendorOption } from "./mappers";
import { MULTIPLIER, typeOptions } from "./types";

type Errors = Partial<Record<"name" | "description" | "ends" | "starts" | "budget" | "form" | "vendor", string>>;

const isoDay = (offsetDays: number) => new Date(Date.now() + offsetDays * 86400000).toISOString().slice(0, 10);

const longDay = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "long" });

export function CampaignForm({ vendors }: { vendors: VendorOption[] }) {
  const router = useRouter();
  const { createCampaign } = useCampaignActions();
  const [name, setName] = useState("");
  const [type, setType] = useState("Double miles");
  const [description, setDescription] = useState("");
  const [vendorId, setVendorId] = useState(vendors[0]?.id ?? "");
  const vendor = vendors.find((v) => v.id === vendorId)?.name ?? "";
  const [starts, setStarts] = useState(() => isoDay(0));
  const [ends, setEnds] = useState(() => isoDay(30));
  const [budget, setBudget] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [created, setCreated] = useState<string | null>(null);

  const [pending, start] = useTransition();
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: Errors = {};
    if (!name.trim()) next.name = "Enter the campaign name.";
    if (!description.trim()) next.description = "Tell agents what the campaign pays.";
    if (!starts) next.starts = "Choose a start date.";
    if (!ends) next.ends = "Choose an end date.";
    else if (starts && ends < starts) next.ends = "The campaign cannot end before it starts.";
    const b = Number(budget.replace(/[€,\s]/g, ""));
    if (!budget.trim() || !(b > 0)) next.budget = "A campaign cannot go live without a budget.";
    setErrors(next);
    if (!vendorId) next.vendor = "Choose a vendor.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    start(async () => {
      const res = await createCampaign({
        supplier: vendorId,
        title: name.trim(),
        description: description.trim(),
        multiplier: MULTIPLIER[type] ?? 2,
        startsAt: starts,
        endsAt: ends,
        budgetEurMinor: Math.round(b * 100),
      });
      if (res.ok) setCreated(res.data.id);
      else setErrors({ form: res.error });
    });
  };

  return (
    <form onSubmit={submit} noValidate>
      <FormFrame
        actions={
          <>
            <LinkButton href="/admin/campaigns" variant="secondary" size="lg">
              Cancel
            </LinkButton>
            <Button type="submit" variant="primary" size="lg" pending={pending}>
              Create campaign
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="flex flex-col gap-4">
            <Panel title="Campaign" subtitle="What agents will see">
              <div className="flex flex-col gap-5">
                <Field label="Campaign name" error={errors.name}>
                  <Input size="lg"
                    value={name}
                    invalid={!!errors.name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Double miles on Emirates"
                  />
                </Field>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <SelectField size="lg" label="Type" value={type} options={typeOptions} onChange={(e) => setType(e.target.value)} />
                </div>
                <Field label="Description" error={errors.description}>
                  <Textarea
                    value={description}
                    invalid={!!errors.description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Every Emirates booking earns twice the usual miles for the whole of November."
                  />
                </Field>
              </div>
            </Panel>

            <Panel title="Scope and funding" subtitle="A campaign cannot go live without a funder and a budget">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <SelectField
                  size="lg"
                  label="Vendor"
                  hint="Charged for the extra miles"
                  error={errors.vendor}
                  value={vendorId}
                  options={vendors.map((v) => ({ value: v.id, label: v.name }))}
                  onChange={(e) => setVendorId(e.target.value)}
                />
                <Field label="Starts" error={errors.starts}>
                  <Input size="lg"
                    icon={Calendar}
                    type="date"
                    value={starts}
                    invalid={!!errors.starts}
                    onChange={(e) => setStarts(e.target.value)}
                  />
                </Field>
                <Field label="Ends" error={errors.ends}>
                  <Input size="lg"
                    icon={Calendar}
                    type="date"
                    value={ends}
                    invalid={!!errors.ends}
                    onChange={(e) => setEnds(e.target.value)}
                  />
                </Field>
                <Field label="Budget" error={errors.budget} hint="Campaign stops when spent">
                  <Input size="lg"
                    value={budget}
                    invalid={!!errors.budget}
                    onChange={(e) => setBudget(e.target.value)}
                    placeholder="€4,000"
                    inputMode="decimal"
                  />
                </Field>
              </div>
            </Panel>
          </div>

          <div className="flex flex-col gap-4">
            {errors.form && (
              <Callout tone="error" title="Could not create the campaign">
                {errors.form}
              </Callout>
            )}
            <Callout tone="info" title="Double the miles, not the booking">
              A €1,000 Emirates booking at 0.5% normally issues 37 miles. Under this campaign it
              issues 75. The extra 38 comes out of the campaign budget, not the commission.
            </Callout>
            <Callout tone="neutral" title="When the budget runs out">
              Bookings keep earning at the normal rate. Agents are never told a booking earned less
              than they expected, so end the campaign rather than letting it lapse silently.
            </Callout>
          </div>
        </div>
      </FormFrame>

      {created && (
        <SuccessModal
          width={460}
          title="Campaign created"
          body={`${name.trim()} starts on ${longDay(starts)}. ${vendor} will be charged for the extra miles as they are issued.`}
          secondary="View campaign"
          onSecondary={() => router.push(`/admin/campaigns/${created}`)}
          onDone={() => router.push("/admin/campaigns")}
        />
      )}
    </form>
  );
}
