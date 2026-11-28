"use client";

import { Handshake } from "lucide-react";
import { useState } from "react";
import { BackLink, Button, Callout, FormFrame, RowsCard, SplitLayout, StatCard, useToast } from "@/components/ui";
import { formatEuro } from "@/features/vendor/commissions/data/numbers";
import { agencyCommission, agencyServices, shareOfSales, valueRank, type Agency } from "../data/agencies";
import { IntroduceDialog } from "./introduce-dialog";

function AgencyStats({ agency: a }: { agency: Agency }) {
  const rank = valueRank(a);
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard label="Reservations" value={a.reservations} sub="With you, last 12 months" />
      <StatCard label="Tracked value" value={formatEuro(a.value)} sub="Confirmed bookings" />
      <StatCard
        label="Your commission"
        value={formatEuro(agencyCommission(a))}
        sub={a.campaignSpend ? `Plus ${formatEuro(a.campaignSpend)} of campaign spend` : "No campaign spend"}
      />
      <StatCard
        label="Share of your sales"
        value={`${shareOfSales(a)}%`}
        sub={a.value === 0 ? "Not selling you yet" : rank === 1 ? "Your largest agency" : `Your #${rank} agency by value`}
      />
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
                  { label: "Agents", sub: `${agency.activeAgents} active this month`, value: agency.agents },
                  { label: "On WowMiles since", value: agency.joined },
                  { label: "First sold you", value: agency.firstSold },
                ]}
              />
              <Callout tone="info" title="You cannot contact them directly">
                Agency contact details stay with Beverly. To reach this agency, raise it in Support and Beverly will pass it on.
              </Callout>
            </>
          }
        >
          <RowsCard
            title="What they sell you"
            subtitle="Last 12 months"
            empty="This agency has not sold you anything yet"
            rows={agencyServices(agency).map((s) => ({
              label: s.name,
              sub: `${s.reservations} reservations`,
              value: formatEuro(s.value),
            }))}
          />
          <RowsCard
            title="Recent reservations"
            empty="Reservations will appear here once they book you"
            rows={agency.recent.map((r) => ({
              label: r.id,
              sub: `${r.flight} · ${r.date} · ${r.state}`,
              value: formatEuro(r.value),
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
