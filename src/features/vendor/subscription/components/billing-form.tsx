"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  BackLink,
  Button,
  Callout,
  ConfirmModal,
  Field,
  FormFrame,
  Input,
  Panel,
  SplitLayout,
  Textarea,
  DetailRow,
  useToast,
} from "@/components/ui";
import { useUnsavedWarning } from "@/lib/use-unsaved-warning";
import {
  BILLING_DEFAULTS,
  billingTerms,
  validateBilling,
  type BillingErrors,
  type BillingValues,
} from "../data/billing";

const SUBSCRIPTION_HREF = "/vendor/subscription";
const PAIR = "grid grid-cols-1 gap-x-5 gap-y-4 sm:grid-cols-2";

export function BillingForm() {
  const router = useRouter();
  const { toast, show } = useToast();
  const [values, setValues] = useState<BillingValues>(BILLING_DEFAULTS);
  const [saved, setSaved] = useState<BillingValues>(BILLING_DEFAULTS);
  const [errors, setErrors] = useState<BillingErrors>({});
  const [discarding, setDiscarding] = useState(false);

  const dirty = JSON.stringify(values) !== JSON.stringify(saved);
  useUnsavedWarning(dirty);

  const bind = (key: keyof BillingValues) => ({
    value: values[key],
    invalid: !!errors[key],
    onChange: (e: { target: { value: string } }) => {
      setValues((v) => ({ ...v, [key]: e.target.value }));
      setErrors((er) => ({ ...er, [key]: undefined }));
    },
  });

  function save() {
    const found = validateBilling(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    setSaved(values);
    show("Billing details saved");
  }

  const actions = (
    <>
      <Button onClick={() => (dirty ? setDiscarding(true) : router.push(SUBSCRIPTION_HREF))}>Cancel</Button>
      <Button variant="primary" disabled={!dirty} onClick={save}>
        Save changes
      </Button>
    </>
  );

  return (
    <>
      <FormFrame actions={actions}>
        <div className="flex flex-col gap-5">
          <BackLink href={`${SUBSCRIPTION_HREF}/invoices`}>Invoices</BackLink>
          <SplitLayout
            aside={
              <>
                <Panel title="Terms">
                  {billingTerms.map((row) => (
                    <DetailRow key={row.label} {...row} />
                  ))}
                </Panel>
                <Callout tone="warning" title="Late payment pauses new bookings">
                  If an invoice goes 30 days past due, Beverly can pause your services. Miles already earned by agents are never affected.
                </Callout>
              </>
            }
          >
            <Panel title="Who gets the invoice" bodyClassName="flex flex-col gap-4">
              <div className={PAIR}>
                <Field label="Billing contact" error={errors.contact}>
                  <Input {...bind("contact")} autoComplete="name" />
                </Field>
                <Field label="Billing email" error={errors.email}>
                  <Input {...bind("email")} type="email" autoComplete="email" />
                </Field>
              </div>
              <Field label="Billing address" error={errors.address}>
                <Textarea {...bind("address")} autoComplete="street-address" />
              </Field>
              <div className={PAIR}>
                <Field label="VAT number" error={errors.vat}>
                  <Input {...bind("vat")} />
                </Field>
                <Field label="Purchase order" hint="Optional. Printed on every invoice when set.">
                  <Input {...bind("purchaseOrder")} placeholder="Not required" />
                </Field>
              </div>
            </Panel>
            <Panel
              title="How you pay"
              subtitle="Bank transfer only — Beverly does not hold card details"
              bodyClassName="flex flex-col gap-4"
            >
              <div className={PAIR}>
                <Field label="Method">
                  <Input value="Bank transfer" disabled readOnly />
                </Field>
                <Field label="Currency">
                  <Input value="EUR" disabled readOnly />
                </Field>
              </div>
              <Field label="Payment reference to quote" hint="Payments without a reference take longer to match">
                <Input value="EK-WM + invoice number, e.g. EK-WM-CON-2026-10" disabled readOnly />
              </Field>
            </Panel>
          </SplitLayout>
        </div>
      </FormFrame>

      <ConfirmModal
        open={discarding}
        title="Discard your changes?"
        body="Your billing details have not been saved."
        confirmLabel="Discard"
        cancelLabel="Keep editing"
        danger
        onCancel={() => setDiscarding(false)}
        onConfirm={() => router.push(SUBSCRIPTION_HREF)}
      />
      {toast}
    </>
  );
}
