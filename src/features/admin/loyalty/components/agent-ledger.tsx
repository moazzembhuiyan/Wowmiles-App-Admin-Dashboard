"use client";

import { Writable } from "@/features/auth/can";
import { useState } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { Button, Callout, Card, CardHeader, PageBody, StatCard, useToast } from "@/components/ui";
import { BackLink } from "@/components/ui/back-link";
import { adjustBalance } from "@/features/admin/loyalty/actions";
import { fmt, fmtSigned, pointsToNextTier, type LedgerEntry, type LoyaltyAgent } from "@/features/admin/loyalty/types";
import { AdjustmentDialog } from "./adjustment-dialog";

export function AgentLedger({ agent, entries }: { agent: LoyaltyAgent; entries: LedgerEntry[] }) {
  const [open, setOpen] = useState(false);
  const { toast, show } = useToast();

  const next = pointsToNextTier(agent.statusPoints);
  const spent = agent.lifetimeRedeemed;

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
          sub={agent.pending > 0 ? "Released after the pending period" : "Nothing pending"}
        />
        <StatCard
          label="Lifetime earned"
          value={fmt(agent.lifetimeEarned)}
          sub={`Redeemed ${fmt(agent.lifetimeRedeemed)}`}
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
        onApply={async (a, delta, reason, note, key) => {
          const res = await adjustBalance(a.id, delta, reason, note, key);
          if (!res.ok) return show(res.error);
          setOpen(false);
          show(`${fmtSigned(delta)} miles applied to ${a.name}.`);
        }}
      />
      {toast}
    </PageBody>
  );
}
