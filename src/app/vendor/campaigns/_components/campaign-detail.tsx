"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { PageMeta } from "@/components/layout/page-meta";
import { Button, Callout, ConfirmModal, DetailRow, FormFrame, LinkButton, Panel, StatCard, useToast } from "@/components/ui";
import { EDITABLE_STATUSES, eur, type Campaign } from "./campaigns";
import { useCampaignActions } from "./use-campaign-actions";
import { CampaignPerformance } from "./campaign-performance";
import { TopUpDialog } from "./top-up-dialog";

export function CampaignDetail({ campaign: c }: { campaign: Campaign }) {
  const { deleteCampaign, endCampaign, launchCampaign, pauseCampaign, resumeCampaign, submitCampaign, topUpCampaign } = useCampaignActions();
  const router = useRouter();
  const [, startTransition] = useTransition();
  const status = c.status;
  const budget = c.budget ?? 0;
  const [pausing, setPausing] = useState(false);
  const [ending, setEnding] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [toppingUp, setToppingUp] = useState(false);
  const { toast, show } = useToast();
  const [launchKey] = useState(() => crypto.randomUUID());
  const editable = EDITABLE_STATUSES.includes(c.status);

  const closed = status === "Ended";
  const live = status === "Running";
  const pct = budget > 0 ? Math.min(100, Math.round((c.spent / budget) * 100)) : 0;
  const reservations = c.results?.reservations[0] ?? 0;
  const left = Math.max(0, budget - c.spent);
  const topUpAllowed = ["Running", "Scheduled", "Paused", "Budget spent"].includes(status) && budget > 0;

  const act = (call: () => Promise<{ ok: boolean; error?: string }>, message: string) =>
    startTransition(async () => {
      const result = await call();
      if (result.ok) {
        show(message);
        router.refresh();
      } else show(result.error ?? "Something went wrong");
    });

  return (
    <>
      <PageMeta
        title={c.name}
        subtitle={`${c.multiplier} on ${c.appliesTo.toLowerCase()} · ${c.period} · ${status.toLowerCase()}`}
      />
      <FormFrame
        actions={
          editable ? (
            <>
              <LinkButton href={`/vendor/campaigns/${c.id}/edit`} variant="secondary" size="lg">
                Edit campaign
              </LinkButton>
              <Button size="lg" className="border-error text-error-ink hover:bg-error-subtle" onClick={() => setDeleting(true)}>
                Delete campaign
              </Button>
              <Button size="lg" onClick={() => act(() => submitCampaign(c.id), `${c.name} submitted for review.`)}>
                Submit for review
              </Button>
              <Button size="lg" variant="primary" onClick={() => act(() => launchCampaign(c.id, launchKey), `${c.name} launched.`)}>
                Launch campaign
              </Button>
            </>
          ) : (
          <>
            {status === "Paused" ? (
              <Button size="lg" disabled={c.pausedByAdmin} onClick={() => act(() => resumeCampaign(c.id), `${c.name} resumed.`)}>
                Resume campaign
              </Button>
            ) : (
              <Button size="lg" disabled={!live} onClick={() => setPausing(true)}>
                Pause campaign
              </Button>
            )}
            <Button size="lg" disabled={closed || !["Running", "Scheduled", "Paused"].includes(status)} onClick={() => setEnding(true)}>
              End campaign
            </Button>
            <Button size="lg" variant="primary" disabled={!topUpAllowed} onClick={() => setToppingUp(true)}>
              Top up budget
            </Button>
          </>
          )
        }
      >
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Budget spent" value={eur(c.spent)} sub={budget > 0 ? `${pct}% of ${eur(budget)}` : "No budget set"} />
            <StatCard label="Reservations" value={reservations.toLocaleString("en")} sub={reservations ? "Since the campaign began" : "None yet"} />
            <StatCard label="Extra miles funded" value={(c.results?.bonusMiles ?? 0).toLocaleString("en")} sub="On top of the usual rate" />
            <StatCard label="Cost per reservation" value={reservations ? eur(c.spent / reservations) : "—"} sub="Campaign spend only" />
          </div>

          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
            <CampaignPerformance campaign={c} />

            <div className="flex flex-col gap-4">
              <Panel title="Campaign">
                <div className="-mt-1">
                  <DetailRow label="Multiplier" sub="On top of the usual rate" value={c.multiplier} />
                  <DetailRow label="Applies to" sub={c.services ? `${c.services} ${c.services === 1 ? "service" : "services"}` : "Every live service"} value={c.appliesTo} />
                  <DetailRow label="Budget left" sub={live ? "Until it is spent" : "Not running"} value={eur(left)} />
                </div>
              </Panel>
              {live && c.results?.exhaustsEarly && (
                <Callout tone="warning" title="Budget may run out early">
                  At the current rate this budget is gone before the end date. Top it up to keep the {c.multiplier} running.
                </Callout>
              )}
              {c.pausedByAdmin && (
                <Callout tone="warning" title="Paused by Beverly">
                  Only Beverly can resume this campaign. Contact support if you need it running.
                </Callout>
              )}
              {editable && (
                <Callout tone="neutral" title="Not live yet">
                  {c.budget ? "This campaign is a draft. Launch it to start, or edit it first." : "This campaign has no budget yet. Edit it to set one, then launch."} Agents never see it until it is launched. You can delete it any time.
                </Callout>
              )}
              {c.reviewNote && status === "Rejected" && (
                <Callout tone="error" title="Not approved">
                  {c.reviewNote}
                </Callout>
              )}
            </div>
          </div>
        </div>
      </FormFrame>

      {pausing && (
        <ConfirmModal
          title="Pause campaign?"
          body={`${c.name} stops paying extra miles straight away. Bookings keep earning the normal rate. You can resume it any time.`}
          confirmLabel="Pause campaign"
          onCancel={() => setPausing(false)}
          onConfirm={() => {
            setPausing(false);
            act(() => pauseCampaign(c.id), `${c.name} paused.`);
          }}
        />
      )}
      {ending && (
        <ConfirmModal
          danger
          title="End campaign?"
          body={`${c.name} stops for good. Reservations already submitted keep the multiplier they locked.`}
          confirmLabel="End campaign"
          onCancel={() => setEnding(false)}
          onConfirm={() => {
            setEnding(false);
            act(() => endCampaign(c.id), `${c.name} ended.`);
          }}
        />
      )}
      {deleting && (
        <ConfirmModal
          danger
          title="Delete campaign?"
          body={`${c.name} is removed for good. It never ran, so no budget has been used.`}
          confirmLabel="Delete campaign"
          cancelLabel="Keep it"
          onCancel={() => setDeleting(false)}
          onConfirm={async () => {
            setDeleting(false);
            const result = await deleteCampaign(c.id);
            if (result.ok) router.replace("/vendor/campaigns");
            else show(result.error ?? "Something went wrong");
          }}
        />
      )}
      {toppingUp && (
        <TopUpDialog
          currentBudget={eur(budget)}
          onClose={() => setToppingUp(false)}
          onSubmit={async (amount, key) => {
            const result = await topUpCampaign(c.id, amount, key);
            if (!result.ok) return result.error;
            setToppingUp(false);
            show(`Budget topped up by ${eur(amount)}.`);
            router.refresh();
            return null;
          }}
        />
      )}
      {toast}
    </>
  );
}
