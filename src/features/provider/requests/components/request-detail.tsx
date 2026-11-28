"use client";

import { CircleCheck, CircleX, MessageSquareMore, UserX } from "lucide-react";
import { useState } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import {
  BackLink,
  Button,
  Callout,
  FormActionBar,
  PageBody,
  Pill,
  StatCard,
  useToast,
} from "@/components/ui";
import { STATUS_TONE, firstName, formatEuro, guestsLabel, type ProviderRequest } from "../data/requests";
import { AgreedCard, AskedForCard, SettlementCard } from "./request-facts";
import { RequestDialogs, type RequestDecision, type RequestDialogState } from "./request-dialogs";

type Outcome = "open" | "confirmed" | "rejected" | "attended" | "disputed";

function respondByStat(r: ProviderRequest, outcome: Outcome) {
  if (outcome === "confirmed") return { label: "Outcome", value: "Confirmed", sub: "Agent notified" };
  if (outcome === "rejected") return { label: "Outcome", value: "Rejected", sub: "Miles returned" };
  if (outcome === "attended") return { label: "Outcome", value: "Attended", sub: "In your next settlement" };
  if (outcome === "disputed") return { label: "Outcome", value: "Disputed", sub: "Beverly is reviewing" };
  if (r.status !== "Awaiting you") return { label: "Outcome", value: r.respondBy, sub: r.status };
  const [day, time] = r.respondBy.split(", ");
  return { label: "Respond by", value: day, sub: time };
}

export function RequestDetail({ request: r }: { request: ProviderRequest }) {
  const [outcome, setOutcome] = useState<Outcome>("open");
  const [dialog, setDialog] = useState<RequestDialogState | null>(null);
  const { toast, show } = useToast();

  const open = r.status === "Awaiting you" && outcome === "open";
  const agent = firstName(r);
  const respond = respondByStat(r, outcome);
  const upcoming = r.status === "Upcoming" && outcome === "open";
  const status = outcome === "confirmed" ? "Upcoming" : outcome === "attended" ? "Issued" : outcome === "disputed" ? "Disputed" : r.status;

  const decide = (next: Outcome | null, message: string) => {
    if (next) setOutcome(next);
    setDialog(null);
    show(message);
  };
  const onDecide: RequestDecision = {
    confirm: () => decide("confirmed", `${r.id} confirmed. ${agent} has been notified.`),
    change: () => decide(null, `Change request sent to ${agent}.`),
    attended: () => decide("attended", `${r.id} marked as attended. It moves to your next settlement.`),
    dispute: () => decide("disputed", `Dispute opened for ${r.id}. Beverly will review it.`),
    reject: () => decide("rejected", `${r.id} rejected. ${r.miles.toLocaleString("en")} miles returned to ${agent}.`),
  };

  return (
    <>
      <PageMeta title={r.id} subtitle={`${r.agent} · ${r.agency} · ${r.redeemed.toLowerCase()} 2026`} />
      <PageBody className="gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <BackLink href="/provider/requests">All requests</BackLink>
          {outcome === "rejected" ? <Pill tone="error">Rejected</Pill> : <Pill tone={STATUS_TONE[status]}>{status}</Pill>}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Experience" value={r.experience.replace(/ for two$/, "")} sub={`For ${guestsLabel(r.guests.length)}`} />
          <StatCard label="Agent paid" value={`${r.miles.toLocaleString("en")} miles`} sub={outcome === "open" ? "Held until you confirm" : "Held miles settled"} />
          <StatCard label="You settle at" value={formatEuro(r.rate)} sub="Your agreed rate" />
          <StatCard label={respond.label} value={respond.value} sub={respond.sub} tone={open ? "warning" : "default"} />
        </div>

        <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="flex flex-col gap-4">
            <AskedForCard request={r} />
            <AgreedCard request={r} />
          </div>
          <div className="flex flex-col gap-4">
            {open && (
              <Callout title="Their miles are on hold">
                {agent}&rsquo;s {r.miles.toLocaleString("en")} miles are reserved, not spent. Confirm and they are used;
                reject and they go straight back to {agent}.
              </Callout>
            )}
            <SettlementCard request={r} />
          </div>
        </div>
      </PageBody>

      {open && (
        <FormActionBar>
          <Button size="lg" className="mr-auto text-error" onClick={() => setDialog({ kind: "reject", request: r })}>
            <CircleX size={16} />
            Reject
          </Button>
          <Button size="lg" onClick={() => setDialog({ kind: "change", request: r })}>
            <MessageSquareMore size={16} />
            Ask for a change
          </Button>
          <Button size="lg" variant="primary" onClick={() => setDialog({ kind: "confirm", request: r })}>
            <CircleCheck size={16} />
            Confirm this booking
          </Button>
        </FormActionBar>
      )}

      {upcoming && (
        <FormActionBar>
          <Button size="lg" className="mr-auto text-error" onClick={() => setDialog({ kind: "dispute", request: r })}>
            <UserX size={16} />
            Guest did not arrive
          </Button>
          <Button size="lg" variant="primary" onClick={() => setDialog({ kind: "attended", request: r })}>
            <CircleCheck size={16} />
            Mark attended
          </Button>
        </FormActionBar>
      )}

      <RequestDialogs dialog={dialog} onClose={() => setDialog(null)} onDecide={onDecide} />
      {toast}
    </>
  );
}
