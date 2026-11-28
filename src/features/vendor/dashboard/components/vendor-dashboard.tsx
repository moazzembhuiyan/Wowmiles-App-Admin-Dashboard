"use client";

import { useMemo } from "react";
import { useGlobalSearch } from "@/components/layout/search-context";
import { Callout, DetailRow, PageBody, Panel, StatCard } from "@/components/ui";
import {
  COMMISSION_RATE,
  eur,
  isOpen,
  reservations,
} from "@/features/vendor/reservations/data/reservations";
import { campaign, milesIssued, subscription, trackedSales } from "../data/dashboard";
import { WaitingList } from "./waiting-list";

const WAITING_SHOWN = 5;
const openReservations = reservations.filter((r) => isOpen(r.status));
const commission = Math.round(trackedSales * COMMISSION_RATE);

export function VendorDashboard() {
  const { search } = useGlobalSearch();

  const waiting = useMemo(() => {
    const q = search.trim().toLowerCase();
    const matches = q
      ? openReservations.filter((r) => `${r.id} ${r.agency} ${r.flight}`.toLowerCase().includes(q))
      : openReservations;
    return matches.slice(0, WAITING_SHOWN);
  }, [search]);

  const spentPercent = Math.round((campaign.spent / campaign.budget) * 100);

  return (
    <PageBody>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Waiting on you" value={openReservations.length} sub="Reservations to confirm" tone="warning" />
        <StatCard label="Tracked sales" value={eur(trackedSales)} sub="November to date" />
        <StatCard label="Your commission" value={eur(commission)} sub={`At ${COMMISSION_RATE * 100}% of tracked sales`} />
        <StatCard
          label="Miles issued to agents"
          value={milesIssued.toLocaleString("en")}
          sub={`Worth ${eur(Math.floor(milesIssued * 0.1))} of rewards`}
        />
      </div>

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <WaitingList reservations={waiting} />
        <div className="flex flex-col gap-5">
          <Panel title="Subscription">
            <DetailRow label="Plan" sub={subscription.plan} value={subscription.planType} />
            <DetailRow label="Renews" sub={subscription.renews} value={subscription.renewsOn} />
            <DetailRow label="Annual fee" value={subscription.annualFee} />
          </Panel>
          <Panel title="Active campaign" subtitle={campaign.name}>
            <DetailRow
              label="Budget"
              sub={`${spentPercent}% spent`}
              value={`${eur(campaign.spent)} of ${eur(campaign.budget)}`}
            />
            <DetailRow label="Ends" sub={`${campaign.daysLeft} days left`} value={campaign.endsOn} />
          </Panel>
          <Callout tone="info" title="Where your commission goes">
            Every €1 of commission splits 75 / 25 — €0.75 funds 7.5 miles for the agent who sold it, €0.25 is
            Beverly’s.
          </Callout>
        </div>
      </div>
    </PageBody>
  );
}
