"use client";

import { useState } from "react";
import { Button, ConfirmModal, FormFrame, LinkButton, useToast } from "@/components/ui";
import type { Listing, ListingDraft, ListingStatus } from "../data/listings";
import { ListingConditionsCard } from "./listing-conditions-card";
import { ListingContentCard, type DraftErrors } from "./listing-content-card";
import { ListingPricePanel } from "./listing-price-panel";
import { ListingStatusPill } from "./listing-status-pill";

const draftOf = (l: Listing): ListingDraft => ({
  title: l.title,
  category: l.category,
  location: l.location,
  duration: l.duration,
  description: l.description,
  included: l.included,
  notIncluded: l.notIncluded,
  cancellationHours: l.cancellationHours,
  needFromAgent: l.needFromAgent,
});

function validate(draft: ListingDraft): DraftErrors {
  const errors: DraftErrors = {};
  if (!draft.title.trim()) errors.title = "Give the listing a title.";
  if (!draft.location.trim()) errors.location = "Say where it takes place.";
  if (!draft.duration.trim()) errors.duration = "Add how long it lasts.";
  return errors;
}

export function ListingDetail({ listing }: { listing: Listing }) {
  const [saved, setSaved] = useState<ListingDraft>(() => draftOf(listing));
  const [draft, setDraft] = useState<ListingDraft>(saved);
  const [errors, setErrors] = useState<DraftErrors>({});
  const [status, setStatus] = useState<ListingStatus>(listing.status);
  const [confirmingPause, setConfirmingPause] = useState(false);
  const { toast, show } = useToast();

  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);

  const change = <K extends keyof ListingDraft>(key: K, value: ListingDraft[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const save = () => {
    const found = validate(draft);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    setSaved(draft);
    show("Listing saved");
  };

  const pause = () => {
    setStatus("Paused");
    setConfirmingPause(false);
    show("Listing paused. Agents can no longer redeem it.");
  };

  const resume = () => {
    setStatus("Live");
    show("Listing is live again");
  };

  return (
    <FormFrame
      actions={
        <>
          <span className="mr-auto hidden items-center gap-2 text-[14px] text-ink-tertiary sm:flex">
            Status <ListingStatusPill status={status} />
          </span>
          {status === "Live" && <Button onClick={() => setConfirmingPause(true)}>Pause listing</Button>}
          {status === "Paused" && <Button onClick={resume}>Resume listing</Button>}
          <LinkButton variant="secondary" href={`/provider/listings/${listing.id}/availability`}>
            Manage availability
          </LinkButton>
          <Button variant="primary" disabled={!dirty} onClick={save}>
            Save changes
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5 lg:flex-row">
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <ListingContentCard draft={draft} errors={errors} onChange={change} />
          <ListingConditionsCard draft={draft} onChange={change} />
        </div>
        <aside className="flex w-full shrink-0 flex-col gap-4 lg:w-[340px]">
          <ListingPricePanel listing={listing} />
        </aside>
      </div>

      {confirmingPause && (
        <ConfirmModal
          title="Pause this listing?"
          body="It will disappear from the catalogue. Requests you have already confirmed are not affected, and you can resume it at any time."
          confirmLabel="Pause listing"
          cancelLabel="Keep live"
          onConfirm={pause}
          onCancel={() => setConfirmingPause(false)}
        />
      )}
      {toast}
    </FormFrame>
  );
}
