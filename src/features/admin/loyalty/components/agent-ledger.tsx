"use client";

import { Writable } from "@/features/auth/can";
import { useState } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { Button, Callout, Card, CardHeader, PageBody, StatCard, useToast } from "@/components/ui";
import { BackLink } from "@/components/ui/back-link";
import { pointsToNextTier } from "@/features/admin/agencies/data/consultant";
import { fmt, fmtSigned, getLedger, type LedgerEntry, type LoyaltyAgent } from "@/features/admin/loyalty/data/loyalty";
import { AdjustmentDialog } from "./adjustment-dialog";

export function AgentLedger({ agent: initial }: { agent: LoyaltyAgent }) {
  const [agent, setAgent] = useState(initial);
  const [entries, setEntries] = useState<LedgerEntry[]>(() => getLedger(initial));
  const [open, setOpen] = useState(false);
  const { toast, show } = useToast();

  const next = pointsToNextTier(agent.statusPoints);
  const spent = Math.max(0, agent.statusPoints - agent.available);
  const bookings = Math.round(agent.statusPoints * 0.54);
  const academy = Math.round(agent.statusPoints * 0.29);
  const events = agent.statusPoints - bookings - academy;

  return (
    <PageBody>
      <PageMeta
        title={agent.name}
        subtitle={`${agent.agency} · ${agent.tier} · member since ${agent.member}`}
      />
      <BackLink href="/loyalty">All balances</BackLink>

      <div className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Available" value={fmt(agent.available)} sub={`Worth €${fmt(Math.round(agent.available / 10))} of rewards`} />
        <StatCard
          label="Pending"
          value={fmt(agent.pending)}
          sub={agent.pending > 0 ? "1 booking awaiting approval" : "Nothing awaiting approval"}
        />
        <StatCard
          label="Lifetime earned"
          value={fmt(agent.statusPoints)}
          sub={`Bookings ${fmt(bookings)} · academy ${fmt(academy)} · events ${fmt(events)}`}
        />
        <StatCard label="Status points" value={fmt(agent.statusPoints)} sub={next ? `${fmt(next.gap)} to ${next.tier}` : "Top tier reached"} />
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Card>
          <CardHeader
            title="Ledger"
            subtitle="Newest first. Entries are never edited, only cancelled out. A reversal can take a balance below zero."
          />
          <ul>
            {entries.map((e) => (
              <li key={e.id} className="flex items-center gap-4 border-t border-hairline px-5 py-3.5">
                <span className="w-14 shrink-0 text-[15px] text-ink-tertiary sm:w-[126px]">{e.date}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-[17px] font-medium leading-6 text-ink">{e.title}</p>
                  <p className="text-[14px] leading-5 text-ink-tertiary">{e.detail}</p>
                </div>
                <span className={`shrink-0 text-[16px] font-medium ${e.amount < 0 ? "text-error-ink" : "text-success-ink"}`}>
                  {fmtSigned(e.amount)}
                </span>
              </li>
            ))}
          </ul>
        </Card>

        <div className="flex flex-col gap-4">
          <Writable>
            <Button variant="primary" size="lg" onClick={() => setOpen(true)}>
              Make an adjustment
            </Button>
          </Writable>
          <Callout tone="info" title="Spending never costs a tier">
            This agent has spent {fmt(spent)} miles and is still {agent.tier}. Status points only move when miles are earned or reversed.
          </Callout>
          <Callout tone="neutral" title="Wallet">
            {agent.agency} uses individual wallets, so this balance belongs to the agent, not the agency.
          </Callout>
        </div>
      </div>

      <AdjustmentDialog
        agent={open ? agent : null}
        onClose={() => setOpen(false)}
        onApply={(a, delta, reason, note) => {
          setAgent({ ...a, available: a.available + delta });
          setEntries((list) => [
            { id: `m${list.length}`, date: "Today", title: "Manual adjustment", detail: `${reason} · ${note}`, amount: delta },
            ...list,
          ]);
          setOpen(false);
          show(`${fmtSigned(delta)} miles applied to ${a.name}.`);
        }}
      />
      {toast}
    </PageBody>
  );
}
