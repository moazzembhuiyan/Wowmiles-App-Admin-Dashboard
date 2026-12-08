"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { BackLink, Button, ConfirmModal, Field, FormCard, FormFrame, Input, RowsCard, SelectField, SplitLayout, SuccessModal, Textarea, Callout } from "@/components/ui";
import { useUnsavedWarning } from "@/lib/use-unsaved-warning";
import { formatEuro } from "./numbers";
import { BALANCE_DATE, COMMITTED_AMOUNT, REFUND_REASONS, UNCOMMITTED_BALANCE } from "./fund";
import { SampleDataNote } from "../../_shared/SampleDataNote";

const FUND_HREF = "/vendor/commissions/fund";
const NEXT_STEPS = [
  { label: "1. Beverly checks the balance", sub: "Recalculated on the day" },
  { label: "2. Your contract terms apply", sub: "Rate and retained remainder" },
  { label: "3. Paid to your billing account", sub: "Within 30 days of approval" },
];

const parseAmount = (value: string) => Number(value.replace(/,/g, ""));

type Errors = { amount?: string; reason?: string; note?: string };

function validate(amount: string, reason: string, note: string): Errors {
  const errors: Errors = {};
  const value = parseAmount(amount);
  if (!amount.trim() || Number.isNaN(value)) errors.amount = "Enter the amount you want back.";
  else if (value <= 0) errors.amount = "The amount must be more than €0.";
  else if (value > UNCOMMITTED_BALANCE) errors.amount = `You can request at most ${formatEuro(UNCOMMITTED_BALANCE)}.`;
  if (!reason) errors.reason = "Choose a reason for the request.";
  if (reason === "other" && note.trim().length < 10) errors.note = "Add a few words so Beverly understands the request.";
  return errors;
}

/** Refund request for the uncommitted part of the loyalty fund. */
export function RefundForm() {
  const router = useRouter();
  const [amount, setAmount] = useState(String(UNCOMMITTED_BALANCE));
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);
  const [confirmingCancel, setConfirmingCancel] = useState(false);

  const dirty = !sent && (amount !== String(UNCOMMITTED_BALANCE) || reason !== "" || note !== "");
  useUnsavedWarning(dirty);

  const submit = () => {
    const found = validate(amount, reason, note);
    setErrors(found);
    if (Object.keys(found).length === 0) setSent(true);
  };

  const cancel = () => (dirty ? setConfirmingCancel(true) : router.push(FUND_HREF));

  return (
    <FormFrame
      actions={
        <>
          <Button onClick={cancel}>Cancel</Button>
          <Button variant="primary" onClick={submit}>
            Send request
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <SampleDataNote />
        <BackLink href={FUND_HREF}>Back to loyalty fund</BackLink>
        <SplitLayout
          aside={
            <>
              <Callout tone="warning" title="Committed money is not refundable">
                {COMMITTED_AMOUNT} backs miles agents are still holding. Those miles never expire, so that money stays with
                Beverly until they are spent or validly reversed.
              </Callout>
              <RowsCard title="What happens next" rows={NEXT_STEPS} />
            </>
          }
        >
          <RowsCard
            title="What you can request"
            subtitle="Checked against your committed obligations when you submit"
            rows={[
              { label: "Uncommitted balance", sub: `As at ${BALANCE_DATE}`, value: formatEuro(UNCOMMITTED_BALANCE) },
              { label: "Already requested", sub: "None pending", value: "€0" },
              { label: "Available to request", value: formatEuro(UNCOMMITTED_BALANCE) },
            ]}
          />
          <FormCard title="Your request">
            <Field label="Amount (€)" hint="You can request less than the full amount" error={errors.amount}>
              <Input
                size="lg"
                inputMode="decimal"
                value={amount}
                invalid={!!errors.amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </Field>
            <SelectField
              label="Reason"
              size="lg"
              options={REFUND_REASONS}
              value={reason}
              error={errors.reason}
              onChange={(e) => setReason(e.target.value)}
            />
            <Field label="Anything Beverly should know" error={errors.note}>
              <Textarea
                placeholder="Optional"
                value={note}
                invalid={!!errors.note}
                onChange={(e) => setNote(e.target.value)}
              />
            </Field>
          </FormCard>
        </SplitLayout>
      </div>

      <ConfirmModal
        open={confirmingCancel}
        title="Discard this request?"
        body="What you entered will be lost."
        confirmLabel="Discard"
        cancelLabel="Keep editing"
        danger
        onConfirm={() => router.push(FUND_HREF)}
        onCancel={() => setConfirmingCancel(false)}
      />
      <SuccessModal
        open={sent}
        title="Refund request sent"
        body={`Beverly will check your balance and come back to you about the ${formatEuro(parseAmount(amount))} you asked for.`}
        secondary="Back to commissions"
        onSecondary={() => router.push("/vendor/commissions")}
        onDone={() => router.push(FUND_HREF)}
      />
    </FormFrame>
  );
}
