"use client";

import { useState, type FormEvent } from "react";
import { Button, Field, Input, Modal, ModalTitle, SelectField, Textarea } from "@/components/ui";
import { categories, type Category, type Listing } from "../data/listings";

type Draft = { title: string; category: Category; location: string; duration: string; description: string };
type Errors = Partial<Record<"title" | "location" | "duration", string>>;

const empty: Draft = { title: "", category: "Experience", location: "", duration: "", description: "" };

function validate(draft: Draft): Errors {
  const errors: Errors = {};
  if (!draft.title.trim()) errors.title = "Give the listing a title.";
  if (!draft.location.trim()) errors.location = "Say where it takes place.";
  if (!draft.duration.trim()) errors.duration = "Add how long it lasts.";
  return errors;
}

/** Collects the basics of a new listing; Beverly reviews it and sets the miles price. */
export function NewListingModal({ onSubmit, onClose }: { onSubmit: (listing: Listing) => void; onClose: () => void }) {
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
    onSubmit({
      ...draft,
      id: `new-${Date.now()}`,
      title: draft.title.trim(),
      location: draft.location.trim(),
      place: draft.location.split(",")[0].trim(),
      duration: draft.duration.trim(),
      description: draft.description.trim(),
      miles: 0,
      settleEuro: 0,
      confirmation: "You confirm",
      confirmationWindow: "Within 48 hours",
      status: "In review",
      included: "",
      notIncluded: "",
      cancellationHours: 48,
      needFromAgent: "",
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
        <div className="mt-2 flex gap-3 [&>*]:flex-1">
          <Button size="lg" onClick={onClose}>
            Cancel
          </Button>
          <Button size="lg" variant="primary" type="submit">
            Send for review
          </Button>
        </div>
      </form>
    </Modal>
  );
}
