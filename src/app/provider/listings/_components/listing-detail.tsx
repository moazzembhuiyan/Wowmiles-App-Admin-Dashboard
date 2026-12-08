"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Callout, ConfirmModal, FormFrame, LinkButton, useToast } from "@/components/ui";
import { parseDuration, type Listing, type ListingDraft } from "./data/listings";
import { useListingActions } from "./actions";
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
  requiredInfo: l.requiredInfo,
  proposedMiles: l.proposedMiles,
});

function validate(draft: ListingDraft): DraftErrors {
  const errors: DraftErrors = {};
  if (!draft.title.trim()) errors.title = "Give the listing a title.";
  if (!draft.location.trim()) errors.location = "Say where it takes place.";
  if (!draft.duration.trim()) errors.duration = "Add how long it lasts.";
  else if (parseDuration(draft.duration) === null) errors.duration = "Use a number and a unit, like 3 hours or 90 minutes.";
  return errors;
}

export function ListingDetail({ listing }: { listing: Listing }) {
  const [saved, setSaved] = useState<ListingDraft>(() => draftOf(listing));
  const [draft, setDraft] = useState<ListingDraft>(saved);
  const [errors, setErrors] = useState<DraftErrors>({});
  const [pending, setPending] = useState(false);
  const [confirmingPause, setConfirmingPause] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const router = useRouter();
  const { toast, show } = useToast();
  const { deleteListing, pauseListing, resumeListing, saveListing, submitListing } = useListingActions();

  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);

  const change = <K extends keyof ListingDraft>(key: K, value: ListingDraft[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const act = async (call: () => Promise<{ ok: true } | { ok: false; error: string }>, success: string) => {
    setPending(true);
    const result = await call();
    setPending(false);
    show(result.ok ? success : result.error);
    return result.ok;
  };

  const save = async () => {
    const found = validate(draft);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    if (await act(() => saveListing(listing.id, draft), "Listing saved")) setSaved(draft);
  };

  const send = () => act(() => submitListing(listing.id), "Listing sent for review");

  const pause = async () => {
    setConfirmingPause(false);
    await act(() => pauseListing(listing.id), "Listing paused. Agents can no longer redeem it.");
  };

  const remove = async () => {
    setConfirmingDelete(false);
    if (await act(() => deleteListing(listing.id), "Listing deleted")) router.replace("/provider/listings");
  };

  const resume = () => act(() => resumeListing(listing.id), "Listing is live again");

  const status = listing.status;

  return (
    <FormFrame
      actions={
        <>
          <span className="mr-auto hidden items-center gap-2 text-[14px] text-ink-tertiary sm:flex">
            Status <ListingStatusPill status={status} raw={listing.rawStatus} />
          </span>
          {listing.canPause && <Button onClick={() => setConfirmingPause(true)}>Pause listing</Button>}
          {listing.editable && (
            <Button className="border-error text-error-ink hover:bg-error-subtle" disabled={pending} onClick={() => setConfirmingDelete(true)}>
              Delete listing
            </Button>
          )}
          {listing.canResume && <Button onClick={resume}>Resume listing</Button>}
          <LinkButton variant="secondary" href={`/provider/listings/${listing.id}/availability`}>
            Manage availability
          </LinkButton>
          {listing.editable && (
            <Button disabled={dirty || pending} onClick={send}>
              Send for review
            </Button>
          )}
          <Button variant="primary" disabled={!dirty || !listing.editable} pending={pending} onClick={save}>
            Save changes
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5 lg:flex-row">
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          {!listing.editable && (
            <Callout tone="info" title="Editing is locked">
              Listings can only be edited while they are a draft or after Beverly sends them back. Ask Beverly to reopen this one.
            </Callout>
          )}
          {listing.reviewNote && (
            <Callout tone="warning" title="Note from Beverly">
              {listing.reviewNote}
            </Callout>
          )}
          <ListingContentCard draft={draft} errors={errors} onChange={change} />
          <ListingConditionsCard draft={draft} onChange={change} canAskInfo={listing.confirmation === "You confirm"} />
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
      {confirmingDelete && (
        <ConfirmModal
          title="Delete this listing?"
          body="It will be removed for good. This cannot be undone."
          confirmLabel="Delete listing"
          cancelLabel="Keep it"
          onConfirm={remove}
          onCancel={() => setConfirmingDelete(false)}
        />
      )}
      {toast}
    </FormFrame>
  );
}
