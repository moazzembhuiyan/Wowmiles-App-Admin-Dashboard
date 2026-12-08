"use client";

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
import { COUNTRIES } from "../../_components/types";
import { useProviderActions } from "../../_components/use-provider-actions";

type Errors = Partial<Record<"name" | "email" | "commission" | "phone" | "form", string>>;

export function ProviderForm() {
  const router = useRouter();
  const { createProvider } = useProviderActions();
  const [name, setName] = useState("");
  const [country, setCountry] = useState<string>(COUNTRIES[0].name);
  const [dial, setDial] = useState("+");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [commission, setCommission] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [created, setCreated] = useState(false);

  const [pending, setPending] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const next: Errors = {};
    if (!name.trim()) next.name = "Enter the provider name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = "Enter a valid contact email.";
    const n = Number(commission.replace("%", ""));
    if (!commission.trim() || Number.isNaN(n) || n < 0 || n > 100) next.commission = "Enter a rate between 0% and 100%.";
    if (dial.length < 2 || !phone.trim()) next.phone = "Enter the country code and phone number.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    setPending(true);
    const site = website.trim();
    const res = await createProvider({
      name: name.trim(),
      email: email.trim(),
      countryCode: dial.trim(),
      phone: phone.trim(),
      country: COUNTRIES.find((c) => c.name === country)?.code ?? "",
      website: site && !/^https?:\/\//.test(site) ? `https://${site}` : site,
      commissionPct: n,
    });
    setPending(false);
    if (!res.ok) return setErrors({ form: res.error });
    setCreated(true);
  };

  return (
    <form onSubmit={submit} noValidate>
      <FormFrame
        actions={
          <>
            <LinkButton href="/admin/experiences" variant="secondary" size="lg">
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
                  <SelectField size="lg" label="Country" value={country} options={COUNTRIES.map((c) => c.name)} onChange={(e) => setCountry(e.target.value)} />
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
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-[120px_1fr]">
                  <Field label="Code">
                    <Input size="lg" value={dial} onChange={(e) => setDial(e.target.value)} placeholder="+351" />
                  </Field>
                  <Field label="Phone" error={errors.phone}>
                    <Input size="lg" value={phone} invalid={!!errors.phone} onChange={(e) => setPhone(e.target.value)} placeholder="912345678" inputMode="tel" />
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

            <Panel title="Commercial terms" subtitle="How Beverly settles with this provider">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <Field label="Commission" hint="Percentage Beverly keeps" error={errors.commission}>
                  <Input size="lg"
                    value={commission}
                    invalid={!!errors.commission}
                    onChange={(e) => setCommission(e.target.value)}
                    placeholder="12%"
                    inputMode="decimal"
                  />
                </Field>
              </div>
            </Panel>
            {errors.form && <p role="alert" className="text-[14px] text-error-ink">{errors.form}</p>}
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
          onSecondary={() => router.push("/admin/experiences")}
          onDone={() => router.push("/admin/experiences")}
        />
      )}
    </form>
  );
}
