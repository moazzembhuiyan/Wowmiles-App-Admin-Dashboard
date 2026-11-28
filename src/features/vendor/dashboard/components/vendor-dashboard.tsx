"use client";

import { useMemo } from "react";
import { useGlobalSearch } from "@/components/layout/search-context";
import { Callout, DetailRow, PageBody, Panel, StatCard } from "@/components/ui";
import { eur } from "@/features/vendor/reservations/types";
import type { Dashboard } from "../api";
import { WaitingList } from "./waiting-list";

/** No billing backend yet: the subscription panel stays static. */
const subscription = { plan: "Negotiated", planType: "Airline", renews: "Automatic", renewsOn: "1 Jan 2027", annualFee: "€8,000" };

export function VendorDashboard({ data }: { data: Dashboard }) {
  const { search } = useGlobalSearch();

  const waiting = useMemo(() => {
    const q = search.trim().toLowerCase();
    return q ? data.waiting.items.filter((r) => `${r.id} ${r.agency} ${r.title}`.toLowerCase().includes(q)) : data.waiting.items;
  }, [search, data.waiting.items]);

  const { campaign } = data;
  const rate = data.partner?.ratePct ?? 0;

  return (
    <PageBody>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Waiting on you" value={data.waiting.count} sub="Reservations to confirm" tone="warning" />
        <StatCard
          label="Tracked sales"
          value={eur(data.trackedSales)}
          sub={data.salesChangePct == null ? "This month to date" : `${data.salesChangePct > 0 ? "+" : ""}${data.salesChangePct}% on last month`}
        />
        <StatCard label="Your commission" value={eur(data.commission)} sub={`At ${rate}% of tracked sales`} />
        <StatCard
          label="Miles issued to agents"
          value={data.milesIssued.toLocaleString("en")}
          sub={`Worth ${eur(data.milesValue)} of rewards`}
        />
      </div>

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <WaitingList items={waiting} />
        <div className="flex flex-col gap-5">
          <Panel title="Subscription">
            <DetailRow label="Plan" sub={subscription.plan} value={subscription.planType} />
            <DetailRow label="Renews" sub={subscription.renews} value={subscription.renewsOn} />
            <DetailRow label="Annual fee" value={subscription.annualFee} />
          </Panel>
          <Panel title="Active campaign" subtitle={campaign?.title ?? "None running"}>
            {campaign ? (
              <>
                {campaign.budget != null && campaign.spent != null && (
                  <DetailRow label="Budget" sub={`${campaign.usedPct ?? 0}% spent`} value={`${eur(campaign.spent)} of ${eur(campaign.budget)}`} />
                )}
                <DetailRow label="Ends" value={campaign.endsOn} />
              </>
            ) : (
              <DetailRow label="Campaigns" sub="Start one to boost your bookings" value="-" />
            )}
          </Panel>
          <Callout tone="info" title="Where your commission goes">
            Every €1 of commission splits 75 / 25: €0.75 funds 7.5 miles for the agent who sold it, €0.25 is Beverly&apos;s.
          </Callout>
        </div>
      </div>
    </PageBody>
  );
}
