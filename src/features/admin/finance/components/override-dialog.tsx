"use client";

import { ChevronRight } from "lucide-react";
import { useState } from "react";
import { Button, Callout, Eyebrow, Field, Input, Overlay, Textarea } from "@/components/ui";
import type { CommissionCategory } from "@/features/admin/finance/data/finance";

// 1% of booking value = 100 miles per EUR 1,000 booking, so a rate of r% earns r * 100 miles.
const milesFor = (rate: number) => Math.round(rate * 100);
const euroFor = (rate: number) => (rate * 10).toFixed(2).replace(/\.00$/, "");

function RateOutcome({ label, rate }: { label: string; rate: number | null }) {
  return (
    <div className="min-w-0 flex-1">
      <Eyebrow className="text-[10px]!">{label}</Eyebrow>
      <p className="text-[26px] font-bold leading-8 tracking-[-0.5px] text-ink">
        {rate === null ? "—" : milesFor(rate)} miles
      </p>
      <p className="text-[14px] leading-5 text-ink-tertiary">
        {rate === null ? "—" : `€${euroFor(rate)}`} on a €1,000 booking
      </p>
    </div>
  );
}

export function OverrideDialog({
  row,
  onClose,
  onSave,
}: {
  row: CommissionCategory;
  onClose: () => void;
  /** Resolves to an error message, or nothing on success. */
  onSave: (rate: string, reason: string) => Promise<string | void>;
}) {
  const [rate, setRate] = useState(String(parseFloat(row.rate) || ""));
  const [reason, setReason] = useState("");
  const [error, setError] = useState<{ field: "rate" | "reason"; message: string } | null>(null);
  const parsed = parseFloat(rate);
  const valid = !Number.isNaN(parsed) && parsed > 0 && parsed <= 10;

  const submit = async () => {
    if (!valid) return setError({ field: "rate", message: "Enter a rate between 0 and 10%" });
    if (reason.trim().length < 3) return setError({ field: "reason", message: "Add a reason for the audit log" });
    const failure = await onSave(`${parsed}%`, reason.trim());
    if (failure) setError({ field: "reason", message: failure });
  };

  return (
    <Overlay
      title={`Default rate for ${row.category}`}
      subtitle={`Currently ${row.rate} · applies to bookings submitted from now`}
      onClose={onClose}
      footer={
        <>
          <Button className="flex-1" onClick={onClose}>
            Cancel
          </Button>
          <Button className="flex-1" variant="primary" onClick={submit}>
            Save rate
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="grid gap-4">
          <Field label="Default rate" error={error?.field === "rate" ? error.message : undefined}>
            <div className="relative">
              <Input
                size="lg"
                inputMode="decimal"
                invalid={error?.field === "rate"}
                value={rate}
                onChange={(e) => {
                  setRate(e.target.value);
                  setError(null);
                }}
                className="pr-8"
              />
              <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-ink-tertiary">%</span>
            </div>
          </Field>
        </div>
        <Field label="Reason" error={error?.field === "reason" ? error.message : undefined}>
          <Textarea
            rows={2}
            invalid={error?.field === "reason"}
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              setError(null);
            }}
          />
        </Field>
        <div className="flex items-center gap-3 rounded-[14px] bg-surface-alt p-4">
          <RateOutcome label="Now" rate={parseFloat(row.rate)} />
          <ChevronRight size={16} className="shrink-0 text-ink-tertiary" />
          <RateOutcome label="After" rate={valid ? parsed : null} />
        </div>
        <Callout tone="warning" title="Forward only">
          Miles already credited keep the rate they were earned at. This never reprices an existing balance.
        </Callout>
      </div>
    </Overlay>
  );
}
