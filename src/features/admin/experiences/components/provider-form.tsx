"use client";

import { usePending } from "@/lib/use-pending";
import { Globe, Mail } from "lucide-react";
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
} from "@/components/ui";
import { countries, models, providerStatuses, settlements } from "@/features/admin/experiences/data/experiences";

type Errors = Partial<Record<"name" | "email" | "commission", string>>;

export function ProviderForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [country, setCountry] = useState("Thailand");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [model, setModel] = useState("Commission");
  const [commission, setCommission] = useState("");
  const [settlement, setSettlement] = useState("Monthly");
  const [status, setStatus] = useState("Active");
  const [errors, setErrors] = useState<Errors>({});
  const [created, setCreated] = useState(false);

  const { pending, run } = usePending();
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: Errors = {};
    if (!name.trim()) next.name = "Enter the provider name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = "Enter a valid contact email.";
    if (model !== "Subscription") {
      const n = Number(commission.replace("%", ""));
      if (!commission.trim() || Number.isNaN(n) || n < 0 || n > 100) {
        next.commission = "Enter a rate between 0% and 100%.";
      }
    }
    setErrors(next);
    if (Object.keys(next).length === 0) run(() => setCreated(true));
  };

  return (
    <form onSubmit={submit} noValidate>
      <FormFrame
        actions={
          <>
            <LinkButton href="/experiences" variant="secondary" size="lg">
              Cancel
            </LinkButton>
            <Button type="submit" variant="primary" size="lg" pending={pending}>
              Add provider
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="flex flex-col gap-4">
            <Panel title="Provider" subtitle="The company behind the listings">
              <div className="flex flex-col gap-5">
                <Field label="Provider name" error={errors.name}>
                  <Input size="lg"
                    value={name}
                    invalid={!!errors.name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Anantara Experiences"
                  />
                </Field>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <SelectField size="lg" label="Country" value={country} options={countries} onChange={(e) => setCountry(e.target.value)} />
                  <Field label="Contact email" error={errors.email}>
                    <Input size="lg"
                      icon={Mail}
                      type="email"
                      value={email}
                      invalid={!!errors.email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="partners@provider.com"
                    />
                  </Field>
                </div>
                <Field label="Website">
                  <Input size="lg"
                    icon={Globe}
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    placeholder="provider.com/experiences"
                  />
                </Field>
              </div>
            </Panel>

            <Panel title="Commercial model" subtitle="How Beverly settles with this provider">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <SelectField size="lg" label="Model" value={model} options={models} onChange={(e) => setModel(e.target.value)} />
                <Field
                  label="Commission"
                  hint="Commission or net rate"
                  error={errors.commission}
                >
                  <Input size="lg"
                    value={commission}
                    invalid={!!errors.commission}
                    onChange={(e) => setCommission(e.target.value)}
                    placeholder="12%"
                    inputMode="decimal"
                  />
                </Field>
                <SelectField size="lg" label="Settlement" value={settlement} options={settlements} onChange={(e) => setSettlement(e.target.value)} />
                <SelectField size="lg" label="Status" value={status} options={providerStatuses} onChange={(e) => setStatus(e.target.value)} />
              </div>
            </Panel>
          </div>

          <div className="flex flex-col gap-4">
            <Callout tone="info" title="Photographs">
              Providers upload their own images. Where none are supplied the listing falls back to a
              generic category photo, which must never look like a specific property.
            </Callout>
            <Callout tone="neutral" title="Who confirms">
              Experiences are confirmed by the provider, not by Beverly. The agent sees a pending
              state until the provider accepts.
            </Callout>
          </div>
        </div>
      </FormFrame>

      {created && (
        <SuccessModal
          title="Provider added"
          body={`${name.trim()} can now publish listings. Nothing is visible to agents until the first listing is approved.`}
          secondary="View provider"
          onSecondary={() => router.push("/experiences")}
          onDone={() => router.push("/experiences")}
        />
      )}
    </form>
  );
}
