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
import { RequestDialogs, type RequestDialogState } from "./request-dialogs";

function respondByStat(r: ProviderRequest) {
  if (r.status !== "Awaiting you") return { label: "Outcome", value: r.respondBy, sub: r.status };
  return { label: "Respond by", value: r.respondByDay, sub: r.respondByTime };
}

export function RequestDetail({ request: r }: { request: ProviderRequest }) {
  const [dialog, setDialog] = useState<RequestDialogState | null>(null);
  const { toast, show } = useToast();

  const open = r.status === "Awaiting you";
  const agent = firstName(r);
  const respond = respondByStat(r);
  const upcoming = r.status === "Upcoming";

  const onDone = (message: string) => {
    setDialog(null);
    show(message);
  };

  return (
    <>
      <PageMeta title={r.publicId} subtitle={`${r.agent} · ${r.agency} · ${r.redeemed.toLowerCase()}`} />
      <PageBody className="gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <BackLink href="/provider/requests">All requests</BackLink>
          <Pill tone={STATUS_TONE[r.status]}>{r.status}</Pill>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Experience" value={r.experience.replace(/ for two$/, "")} sub={`For ${guestsLabel(r.guestCount)}`} />
          <StatCard label="Agent paid" value={`${r.miles.toLocaleString("en")} miles`} sub={open ? "Held until you confirm" : "Held miles settled"} />
          <StatCard label="You settle at" value={r.rate ? formatEuro(r.rate) : "Not set yet"} sub="Your agreed rate" />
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

      <RequestDialogs dialog={dialog} onClose={() => setDialog(null)} onDone={onDone} />
      {toast}
    </>
  );
}
