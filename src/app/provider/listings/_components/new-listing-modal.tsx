"use client";

import { useState, type FormEvent } from "react";
import { Button, Field, Input, Modal, ModalTitle, SelectField, Textarea } from "@/components/ui";
import { categories, parseDuration, type Category } from "./data/listings";
import { useListingActions } from "./actions";
import { useSubmit } from "@/app/provider/_components/use-submit";

type Draft = { title: string; category: Category; location: string; duration: string; description: string; fulfilment: "provider_confirm" | "instant_voucher" };
type Errors = Partial<Record<"title" | "location" | "duration", string>>;

const empty: Draft = { title: "", category: "Experience", location: "", duration: "", description: "", fulfilment: "provider_confirm" };

function validate(draft: Draft): Errors {
  const errors: Errors = {};
  if (!draft.title.trim()) errors.title = "Give the listing a title.";
  if (!draft.location.trim()) errors.location = "Say where it takes place.";
  if (!draft.duration.trim()) errors.duration = "Add how long it lasts.";
  else if (parseDuration(draft.duration) === null) errors.duration = "Use a number and a unit, like 3 hours or 90 minutes.";
  return errors;
}

/** Collects the basics of a new listing as a draft; Beverly reviews it once it is sent and sets the miles price. */
export function NewListingModal({ onCreated, onClose }: { onCreated: () => void; onClose: () => void }) {
  const { pending, error, submit: send } = useSubmit();
  const { createListing } = useListingActions();
  const [draft, setDraft] = useState<Draft>(empty);
  const [errors, setErrors] = useState<Errors>({});

  const update = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const found = validate(draft);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    void send(async () => {
      const result = await createListing({
        ...draft,
        included: "",
        notIncluded: "",
        cancellationHours: 48,
        requiredInfo: { preferredDate: false, secondChoiceDate: false, endDate: false, guests: false, pickup: false, notes: false },
        proposedMiles: null,
      });
      if (result.ok) onCreated();
      return result.ok ? { ok: true as const } : result;
    });
  };

  return (
    <Modal onClose={onClose} width={520} closeButton>
      <ModalTitle>Add a listing</ModalTitle>
      <p className="mt-2 text-[15px] leading-6 text-ink-tertiary">
        Beverly reviews new listings and sets the miles price before they go live.
      </p>
      <form onSubmit={submit} noValidate className="mt-5 flex flex-col gap-4">
        <Field label="Title" error={errors.title}>
          <Input value={draft.title} invalid={!!errors.title} onChange={(e) => update("title", e.target.value)} />
        </Field>
        <SelectField
          label="Category"
          options={[...categories]}
          value={draft.category}
          onChange={(e) => update("category", e.target.value as Category)}
        />
        <SelectField
          label="Confirmation"
          options={[
            { value: "provider_confirm", label: "You confirm each request" },
            { value: "instant_voucher", label: "Instant voucher" },
          ]}
          value={draft.fulfilment}
          onChange={(e) => update("fulfilment", e.target.value as Draft["fulfilment"])}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Location" error={errors.location}>
            <Input value={draft.location} invalid={!!errors.location} onChange={(e) => update("location", e.target.value)} />
          </Field>
          <Field label="Duration" error={errors.duration}>
            <Input
              value={draft.duration}
              placeholder="e.g. 3 hours"
              invalid={!!errors.duration}
              onChange={(e) => update("duration", e.target.value)}
            />
          </Field>
        </div>
        <Field label="Description">
          <Textarea value={draft.description} onChange={(e) => update("description", e.target.value)} />
        </Field>
        {error && <p role="alert" className="text-[14px] text-error-ink">{error}</p>}
        <div className="mt-2 flex gap-3 [&>*]:flex-1">
          <Button size="lg" onClick={onClose}>
            Cancel
          </Button>
          <Button size="lg" variant="primary" type="submit" pending={pending}>
            Save draft
          </Button>
        </div>
      </form>
    </Modal>
  );
}
