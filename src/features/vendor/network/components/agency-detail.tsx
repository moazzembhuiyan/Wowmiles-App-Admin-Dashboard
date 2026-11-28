"use client";

import { Handshake } from "lucide-react";
import { useState } from "react";
import { BackLink, Button, Callout, FormFrame, RowsCard, SplitLayout, StatCard, useToast } from "@/components/ui";
import { eur, type AgencyFull as Agency } from "../types";
import { IntroduceDialog } from "./introduce-dialog";

function AgencyStats({ agency: a }: { agency: Agency }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard label="Reservations" value={a.reservations} sub={`${a.rejected} rejected`} />
      <StatCard label="Tracked value" value={eur(a.value)} sub="Confirmed bookings" />
      <StatCard
        label="Your commission"
        value={eur(a.commission)}
        sub="Funded as miles for this agency"
      />
      <StatCard label="Miles issued" value={a.milesIssued.toLocaleString("en")} sub="To this agency's agents" />
    </div>
  );
}

export function AgencyDetail({ agency }: { agency: Agency }) {
  const [introducing, setIntroducing] = useState(false);
  const { toast, show } = useToast();

  return (
    <FormFrame
      actions={
        <Button variant="primary" onClick={() => setIntroducing(true)}>
          <Handshake size={16} />
          Ask Beverly to introduce us
        </Button>
      }
    >
      <div className="flex flex-col gap-5">
        <BackLink href="/vendor/network">Back to network</BackLink>
        <AgencyStats agency={agency} />
        <SplitLayout
          aside={
            <>
              <RowsCard
                title="Agency"
                rows={[
                  { label: "Tier", sub: "Set by Beverly", value: agency.tier },
                  { label: "Agents", sub: "Who have booked you", value: agency.agents },
                  { label: "Country", value: agency.country },
                ]}
              />
              <Callout tone="info" title="You cannot contact them directly">
                Agency contact details stay with Beverly. To reach this agency, raise it in Support and Beverly will pass it on.
              </Callout>
            </>
          }
        >
          <RowsCard
            title="By month"
            subtitle="Last 12 months"
            empty="This agency has not sold you anything yet"
            rows={agency.byMonth.map((m) => ({
              label: m.month,
              sub: `${m.approved} reservations · ${m.miles.toLocaleString("en")} miles`,
              value: eur(m.value),
            }))}
          />
          <RowsCard
            title="Recent reservations"
            empty="Reservations will appear here once they book you"
            rows={agency.recent.map((r) => ({
              label: r.id,
              sub: `${r.title} · ${r.date} · ${r.state}`,
              value: eur(r.value),
            }))}
          />
        </SplitLayout>
      </div>

      {introducing && (
        <IntroduceDialog
          agency={agency}
          onClose={() => setIntroducing(false)}
          onSent={(message) => {
            setIntroducing(false);
            show(message);
          }}
        />
      )}
      {toast}
    </FormFrame>
  );
}
