"use client";

import { useState } from "react";
import { Button, ConfirmModal, FormFrame, useToast } from "@/components/ui";
import { formatRange, type Availability, type BlockedDate } from "./data/availability";
import { useListingActions } from "./actions";
import { BlockDateModal } from "./block-date-modal";
import { BlockedDatesCard } from "./blocked-dates-card";
import { MonthSummary } from "./month-summary";
import { WeekCard, type WeekErrors } from "./week-card";

function validate(a: Availability): WeekErrors {
  const errors: WeekErrors = {};
  if (a.days.length === 0) errors.days = "Pick at least one day.";
  if (a.places !== null && (!Number.isInteger(a.places) || a.places < 1 || a.places > 1000)) {
    errors.places = "Enter a whole number from 1 to 1000, or leave it empty for no limit.";
  }
  return errors;
}

export function AvailabilityEditor({ initial }: { initial: Availability }) {
  const [saved, setSaved] = useState<Availability>(initial);
  const [value, setValue] = useState<Availability>(initial);
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<WeekErrors>({});
  const [blocking, setBlocking] = useState(false);
  const [unblocking, setUnblocking] = useState<BlockedDate | null>(null);
  const { toast, show } = useToast();
  const { saveAvailability } = useListingActions();

  const dirty = JSON.stringify(value) !== JSON.stringify(saved);

  const change = <K extends "days" | "places" | "noticeHours">(key: K, next: Availability[K]) => {
    setValue((v) => ({ ...v, [key]: next }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const addBlock = (block: Omit<BlockedDate, "id">) => {
    const next = [...value.blocked, { ...block, id: `b-${Date.now()}` }].sort((a, b) => a.from.localeCompare(b.from));
    setValue((v) => ({ ...v, blocked: next }));
    setBlocking(false);
    show(`${formatRange(block.from, block.to)} blocked. Save to publish it.`);
  };

  const removeBlock = (block: BlockedDate) => {
    setValue((v) => ({ ...v, blocked: v.blocked.filter((b) => b.id !== block.id) }));
    setUnblocking(null);
    show(`${formatRange(block.from, block.to)} reopened. Save to publish it.`);
  };

  const save = async () => {
    const found = validate(value);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    setPending(true);
    const result = await saveAvailability(value);
    setPending(false);
    if (result.ok) {
      setSaved(value);
      show("Availability saved");
    } else show(result.error);
  };

  return (
    <FormFrame
      actions={
        <>
          {dirty && <span className="mr-auto text-[14px] text-ink-tertiary">You have unsaved changes</span>}
          <Button onClick={() => setBlocking(true)}>Block a date</Button>
          <Button variant="primary" disabled={!dirty} pending={pending} onClick={save}>
            Save changes
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5 lg:flex-row">
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <WeekCard value={value} errors={errors} onChange={change} />
          <BlockedDatesCard blocked={value.blocked} onAdd={() => setBlocking(true)} onRemove={setUnblocking} />
        </div>
        <aside className="flex w-full shrink-0 flex-col gap-4 lg:w-[340px]">
          <MonthSummary />
        </aside>
      </div>

      {blocking && <BlockDateModal onSubmit={addBlock} onClose={() => setBlocking(false)} />}
      {unblocking && (
        <ConfirmModal
          title="Reopen these dates?"
          body={`Agents will be able to pick ${formatRange(unblocking.from, unblocking.to)} again once you save.`}
          confirmLabel="Reopen dates"
          onConfirm={() => removeBlock(unblocking)}
          onCancel={() => setUnblocking(null)}
        />
      )}
      {toast}
    </FormFrame>
  );
}
