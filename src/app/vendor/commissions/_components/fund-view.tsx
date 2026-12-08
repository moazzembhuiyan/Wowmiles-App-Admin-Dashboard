"use client";

import { Download } from "lucide-react";
import { Callout, FormFrame, LinkButton, Button, RowsCard, SplitLayout, StatCard, useToast } from "@/components/ui";
import { fundBalance, fundRefunds, fundSpend, fundStats } from "./fund";
import { SampleDataNote } from "../../_shared/SampleDataNote";

export function FundView() {
  const { toast, show } = useToast();

  return (
    <FormFrame
      actions={
        <>
          <Button onClick={() => show("Fund statement downloaded")}>
            <Download size={16} />
            Download statement
          </Button>
          <LinkButton href="/vendor/commissions/fund/refund">Request a refund</LinkButton>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <SampleDataNote />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {fundStats.map((stat) => (
            <StatCard key={stat.label} {...stat} />
          ))}
        </div>
        <SplitLayout
          aside={
            <>
              <Callout tone="info" title="Miles do not expire">
                Committed money stays committed until the miles are redeemed or validly reversed. Time alone never releases
                it, so there is no breakage to claim back.
              </Callout>
              <RowsCard title="Refunds" rows={fundRefunds} />
            </>
          }
        >
          <RowsCard title="Where your money sits" subtitle="Paid funds only — unpaid invoices are not counted here" rows={fundBalance} />
          <RowsCard title="How agents have spent it" subtitle="Last 12 months" rows={fundSpend} />
        </SplitLayout>
      </div>
      {toast}
    </FormFrame>
  );
}
