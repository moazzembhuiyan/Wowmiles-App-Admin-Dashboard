"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Callout, Field, FormActionBar, Input, LinkButton, Panel, SelectField, SuccessModal } from "@/components/ui";
import { SERVICE_TYPES, rateError, type CategoryOption } from "../../_components/types";
import { useVendorActions } from "../../_components/use-vendor-actions";
import { DetailLayout } from "../../_components/detail-layout";

type ErrorKey = "supplier" | "trading" | "link" | "rate" | "form";
type Errors = Partial<Record<ErrorKey, string>>;

const SECTION_GRID = "grid grid-cols-1 gap-x-5 gap-y-4 sm:grid-cols-2";

function isHttpsUrl(text: string) {
  try {
    const url = new URL(text);
    return url.protocol === "https:" && url.hostname.includes(".");
  } catch {
    return false;
  }
}

function validate(values: { supplier: string; trading: string; link: string; rate: string; categories: number }): Errors {
  const errors: Errors = {};
  if (!/^[a-f0-9]{24}$/i.test(values.supplier.trim())) errors.supplier = "Enter the supplier's account ID (24 characters)";
  if (!values.trading.trim()) errors.trading = "Enter the name agents will see";
  if (values.link.trim() && !isHttpsUrl(values.link.trim())) errors.link = "Enter a valid link, starting with https://";
  const rateProblem = rateError(values.rate);
  if (rateProblem) errors.rate = rateProblem;
  if (values.categories === 0) errors.form = "There are no supplier categories to choose from yet.";
  return errors;
}

export function VendorForm({ categories }: { categories: CategoryOption[] }) {
  const router = useRouter();
  const { createVendor } = useVendorActions();
  const [supplier, setSupplier] = useState("");
  const [trading, setTrading] = useState("");
  const [serviceLabel, setServiceLabel] = useState<string>(SERVICE_TYPES[0].label);
  const [categoryName, setCategoryName] = useState(categories[0]?.name ?? "");
  const [link, setLink] = useState("");
  const [rate, setRate] = useState("0.5");
  const [errors, setErrors] = useState<Errors>({});
  const [createdId, setCreatedId] = useState<string | null>(null);

  const [pending, setPending] = useState(false);
  async function submit() {
    const found = validate({ supplier, trading, link, rate, categories: categories.length });
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    setPending(true);
    const serviceType = SERVICE_TYPES.find((t) => t.label === serviceLabel)?.value ?? "other";
    const categoryId = categories.find((c) => c.name === categoryName)?.id ?? "";
    const res = await createVendor({ supplier: supplier.trim(), name: trading.trim(), serviceType, categoryId, bookingUrl: link.trim(), ratePct: parseFloat(rate) });
    setPending(false);
    if (!res.ok) return setErrors({ form: res.error });
    setCreatedId(res.data);
  }

  return (
    <>
      <DetailLayout
        aside={
          <>
            <Callout title="How the rate works">
              All commission funds the agent&apos;s miles at the programme rate shown in Settings. A €1,000 booking at 0.5% pays €5 commission, which funds 50 miles.
            </Callout>
            <Callout tone="neutral" title="Supplier account first">
              A vendor profile belongs to a supplier account. The supplier registers and is approved under Agencies, then you add the profile here with their account ID.
            </Callout>
          </>
        }
      >
        <Panel title="Vendor" subtitle="How the supplier appears in the agent directory" bodyClassName={SECTION_GRID}>
          <Field label="Supplier account ID" error={errors.supplier} className="sm:col-span-2">
            <Input value={supplier} invalid={!!errors.supplier} onChange={(e) => setSupplier(e.target.value)} placeholder="665f1a2b3c4d5e6f7a8b9c0d" />
          </Field>
          <Field label="Trading name" error={errors.trading}>
            <Input value={trading} invalid={!!errors.trading} onChange={(e) => setTrading(e.target.value)} placeholder="Emirates" />
          </Field>
          <SelectField
            label="Service type"
            value={serviceLabel}
            options={SERVICE_TYPES.map((t) => t.label)}
            onChange={(e) => setServiceLabel(e.target.value)}
          />
          <SelectField
            label="Category"
            value={categoryName}
            options={categories.map((c) => c.name)}
            onChange={(e) => setCategoryName(e.target.value)}
          />
          <Field label="Booking link" hint="Where agents are sent to make the booking" error={errors.link}>
            <Input value={link} invalid={!!errors.link} onChange={(e) => setLink(e.target.value)} placeholder="https://www.emirates.com/booking" />
          </Field>
        </Panel>

        <Panel title="Commercial terms" subtitle="These decide how many miles a booking with this vendor earns" bodyClassName={SECTION_GRID}>
          <Field label="Commission rate (%)" hint="Charged on the booking value" error={errors.rate}>
            <Input value={rate} invalid={!!errors.rate} onChange={(e) => setRate(e.target.value)} />
          </Field>
        </Panel>
        {errors.form && (
          <p role="alert" className="text-[14px] text-error-ink">
            {errors.form}
          </p>
        )}
      </DetailLayout>

      <FormActionBar>
        <LinkButton href="/admin/vendors" variant="secondary">
          Cancel
        </LinkButton>
        <Button variant="primary" pending={pending} onClick={submit}>
          Add vendor
        </Button>
      </FormActionBar>

      <SuccessModal
        open={createdId !== null}
        title="Vendor added"
        body={`${trading} is live in the directory.`}
        secondary="View vendor"
        onSecondary={() => router.push(createdId ? `/admin/vendors/${createdId}` : "/admin/vendors")}
        onDone={() => router.push("/admin/vendors")}
      />
    </>
  );
}
