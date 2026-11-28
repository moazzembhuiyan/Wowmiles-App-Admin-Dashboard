"use client";

import { usePending } from "@/lib/use-pending";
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
import {
  appliesToOptions,
  countsOptions,
  funderOptions,
  typeOptions,
  vendorOptions,
} from "@/features/admin/campaigns/data/campaigns";

type Errors = Partial<Record<"name" | "description" | "ends" | "starts" | "budget", string>>;

const longDay = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "long" });

export function CampaignForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [type, setType] = useState("Double miles");
  const [counts, setCounts] = useState("Bookings");
  const [description, setDescription] = useState("");
  const [appliesTo, setAppliesTo] = useState("One vendor");
  const [vendor, setVendor] = useState("Emirates");
  const [starts, setStarts] = useState("2026-11-01");
  const [ends, setEnds] = useState("2026-11-30");
  const [funder, setFunder] = useState("Emirates");
  const [budget, setBudget] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [created, setCreated] = useState(false);

  const { pending, run } = usePending();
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
    if (Object.keys(next).length === 0) run(() => setCreated(true));
  };

  return (
    <form onSubmit={submit} noValidate>
      <FormFrame
        actions={
          <>
            <LinkButton href="/campaigns" variant="secondary" size="lg">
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
                  <SelectField size="lg" label="What counts" value={counts} options={countsOptions} onChange={(e) => setCounts(e.target.value)} />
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
                <SelectField size="lg" label="Applies to" value={appliesTo} options={appliesToOptions} onChange={(e) => setAppliesTo(e.target.value)} />
                <SelectField
                  size="lg"
                  label="Vendor"
                  value={vendor}
                  options={vendorOptions}
                  disabled={appliesTo !== "One vendor"}
                  onChange={(e) => setVendor(e.target.value)}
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
                <SelectField
                  size="lg"
                  label="Funded by"
                  hint="Charged to their balance"
                  value={funder}
                  options={funderOptions}
                  onChange={(e) => setFunder(e.target.value)}
                />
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
          body={`${name.trim()} starts on ${longDay(starts)}. ${funder} will be charged for the extra miles as they are issued.`}
          secondary="View campaign"
          onSecondary={() => router.push("/campaigns/c1")}
          onDone={() => router.push("/campaigns")}
        />
      )}
    </form>
  );
}
