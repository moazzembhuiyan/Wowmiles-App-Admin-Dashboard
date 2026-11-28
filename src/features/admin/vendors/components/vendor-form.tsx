"use client";

import { usePending } from "@/lib/use-pending";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Callout, Field, FormActionBar, Input, LinkButton, Panel, SelectField, SuccessModal } from "@/components/ui";
import { CATEGORIES, CATEGORY_DEFAULTS, COUNTRIES, INVOICING, getVendor, slugify } from "@/features/admin/vendors/data/vendors";
import { DetailLayout } from "./detail-layout";

type ErrorKey = "legal" | "trading" | "link" | "rate" | "fee";
type Errors = Partial<Record<ErrorKey, string>>;

const SECTION_GRID = "grid grid-cols-1 gap-x-5 gap-y-4 sm:grid-cols-2";

function validate(values: { legal: string; trading: string; link: string; rate: string; fee: string }): Errors {
  const errors: Errors = {};
  if (!values.legal.trim()) errors.legal = "Enter the registered legal name";
  if (!values.trading.trim()) errors.trading = "Enter the name agents will see";
  if (values.link && !/^https?:\/\/.+\..+/.test(values.link)) errors.link = "Use a full link, starting with https://";
  const rate = parseFloat(values.rate);
  if (!(rate > 0 && rate <= 10)) errors.rate = "Enter a rate between 0 and 10%";
  if (!/\d/.test(values.fee)) errors.fee = "Enter the annual subscription";
  return errors;
}

export function VendorForm() {
  const router = useRouter();
  const [legal, setLegal] = useState("");
  const [trading, setTrading] = useState("");
  const [country, setCountry] = useState(COUNTRIES[0]);
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [link, setLink] = useState("");
  const [rate, setRate] = useState(CATEGORY_DEFAULTS[CATEGORIES[0]].rate);
  const [fee, setFee] = useState(CATEGORY_DEFAULTS[CATEGORIES[0]].fee);
  const [invoicing, setInvoicing] = useState(INVOICING[0]);
  const [start, setStart] = useState("2026-12-01");
  const [errors, setErrors] = useState<Errors>({});
  const [added, setAdded] = useState(false);

  function pickCategory(next: string) {
    setCategory(next);
    setRate(CATEGORY_DEFAULTS[next].rate);
    setFee(CATEGORY_DEFAULTS[next].fee);
  }

  const { pending, run } = usePending();
  function submit() {
    const found = validate({ legal, trading, link, rate, fee });
    setErrors(found);
    if (Object.keys(found).length === 0) run(() => setAdded(true));
  }

  const slug = slugify(trading);
  const exists = !!getVendor(slug);

  return (
    <>
      <DetailLayout
        aside={
          <>
            <Callout title="How the rate works">
              Commission × 7.5 gives the agent&apos;s miles. A €1,000 booking at 0.5% pays €5 commission, €3.75 of which funds 37 miles.
            </Callout>
            <Callout tone="neutral" title="Before bookings count">
              Bookings only earn once the vendor is active and the contract start date has passed. Earlier bookings stay pending.
            </Callout>
          </>
        }
      >
        <Panel title="Vendor" subtitle="How the supplier appears in the agent directory" bodyClassName={SECTION_GRID}>
          <Field label="Legal name" error={errors.legal} className="sm:col-span-2">
            <Input value={legal} invalid={!!errors.legal} onChange={(e) => setLegal(e.target.value)} placeholder="Emirates Airline" />
          </Field>
          <Field label="Trading name" error={errors.trading}>
            <Input value={trading} invalid={!!errors.trading} onChange={(e) => setTrading(e.target.value)} placeholder="Emirates" />
          </Field>
          <SelectField label="Country" value={country} options={COUNTRIES} onChange={(e) => setCountry(e.target.value)} />
          <SelectField
            label="Category"
            hint="The category sets the default rate and annual fee"
            value={category}
            options={CATEGORIES}
            onChange={(e) => pickCategory(e.target.value)}
          />
          <Field label="Booking link" hint="Where agents are sent to make the booking" error={errors.link}>
            <Input
              value={link}
              invalid={!!errors.link}
              onChange={(e) => setLink(e.target.value)}
              placeholder="https://www.emirates.com/booking"
            />
          </Field>
        </Panel>

        <Panel title="Commercial terms" subtitle="These decide how many miles a booking with this vendor earns" bodyClassName={SECTION_GRID}>
          <Field label="Commission rate" hint="Charged on the booking value, never on turnover" error={errors.rate}>
            <Input value={rate} invalid={!!errors.rate} onChange={(e) => setRate(e.target.value)} />
          </Field>
          <Field label="Annual subscription" error={errors.fee}>
            <Input value={fee} invalid={!!errors.fee} onChange={(e) => setFee(e.target.value)} />
          </Field>
          <SelectField label="Invoicing" value={invoicing} options={INVOICING} onChange={(e) => setInvoicing(e.target.value)} />
          <Field label="Contract start">
            <Input type="date" value={start} onChange={(e) => setStart(e.target.value)} />
          </Field>
        </Panel>
      </DetailLayout>

      <FormActionBar>
        <LinkButton href="/vendors" variant="secondary">
          Cancel
        </LinkButton>
        <Button variant="primary" pending={pending} onClick={submit}>
          Add vendor
        </Button>
      </FormActionBar>

      <SuccessModal
        open={added}
        title="Vendor added"
        body={`${trading} is live in the directory. Bookings will start earning once the contract start date passes.`}
        secondary="View vendor"
        onSecondary={() => router.push(exists ? `/vendors/${slug}` : "/vendors")}
        onDone={() => router.push("/vendors")}
      />
    </>
  );
}
