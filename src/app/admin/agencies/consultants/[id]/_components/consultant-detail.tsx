"use client";

import { Writable } from "@/hooks/can";
import Link from "next/link";
import { useState } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { Button, Callout, Card, CardHeader, DetailRow, PageBody, StatCard, useToast } from "@/components/ui";
import { nf, pointsToNextTier, type Consultant } from "@/app/admin/agencies/_components/consultant-types";
import { useAgencyActions } from "@/app/admin/agencies/_components/actions";
import { BackLink } from "@/components/ui/back-link";
import { SuspendConsultantDialog } from "@/app/admin/agencies/consultants/_components/suspend-consultant-dialog";

export function ConsultantDetail({ consultant }: { consultant: Consultant }) {
  const [suspended, setSuspended] = useState(consultant.status === "Suspended");
  const [dialog, setDialog] = useState<Consultant | null>(null);
  const { toast, show } = useToast();
  const { reinstateConsultant, suspendConsultant } = useAgencyActions();
  const next = pointsToNextTier(consultant.statusPoints);

  return (
    <PageBody>
      <PageMeta
        title={consultant.name}
        subtitle={`${consultant.agency} · ${consultant.tier} · joined ${consultant.joined}`}
      />
      <BackLink href="/admin/agencies/consultants">All consultants</BackLink>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Available" value={nf(consultant.miles)} sub={`Worth €${nf(Math.round(consultant.miles / 10))}`} />
        <StatCard label="Bookings" value={String(consultant.bookings)} sub={`€${nf(consultant.bookings * 1300)} tracked`} />
        <StatCard label="Status points" value={nf(consultant.statusPoints)} sub={next ? `${nf(next.gap)} to ${next.tier}` : "Top tier reached"} />
        <StatCard
          label="Courses done"
          value={String(consultant.courses)}
          sub={`${consultant.eventsAttended} event${consultant.eventsAttended === 1 ? "" : "s"} attended`}
        />
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader title="Profile" />
            <div className="px-5 pb-2">
              <DetailRow label="Email" value={consultant.email} />
              <DetailRow label="Agency" sub={`Verified ${consultant.verified}`} value={consultant.agency} />
              <DetailRow label="Wallet" sub="Set per agency" value={consultant.wallet} />
            </div>
          </Card>

          {consultant.badges.length > 0 && (
            <Card>
              <CardHeader title="Recognition" subtitle="Badges and certificates" />
              <div className="px-5 pb-2">
                {consultant.badges.map((b) => (
                  <DetailRow key={b.title} label={b.title} sub={b.sub} value={b.state} />
                ))}
              </div>
            </Card>
          )}
        </div>

        <div className="flex flex-col gap-3">
          <Link
            href={`/admin/loyalty/${consultant.id}`}
            className="flex h-12 items-center justify-center rounded-xl border border-hairline bg-surface text-[15px] font-medium text-ink-tertiary shadow-card hover:bg-canvas hover:text-ink"
          >
            View ledger
          </Link>
          <Writable>
          {suspended ? (
            <Button
              size="lg"
              className="text-brand"
              onClick={async () => {
                const res = await reinstateConsultant(consultant.id);
                if (!res.ok) return show(res.error);
                setSuspended(false);
                show(`${consultant.name} reinstated.`);
              }}
            >
              Lift suspension
            </Button>
          ) : (
            <Button size="lg" className="text-ink-tertiary" onClick={() => setDialog(consultant)}>
              Suspend access
            </Button>
          )}
          </Writable>
          <Callout tone="info" title={suspended ? "Access suspended" : "Suspending stops earning"}>
            {suspended
              ? "This agent is signed out and cannot register bookings or redeem rewards. Their balance is kept."
              : "A suspended agent keeps the miles they already hold but cannot register bookings or redeem anything. The balance is not cleared."}
          </Callout>
        </div>
      </div>

      <SuspendConsultantDialog
        consultant={dialog}
        onClose={() => setDialog(null)}
        onConfirm={async (c, reason) => {
          const res = await suspendConsultant(c.id, reason);
          setDialog(null);
          if (!res.ok) return show(res.error);
          setSuspended(true);
          show(`${c.name} suspended. Reason: ${reason.toLowerCase()}.`);
        }}
      />
      {toast}
    </PageBody>
  );
}
