"use client";

import { Card, Segmented } from "@/components/ui";
import { financeTabs } from "@/features/admin/finance/data/finance";

export function SubscriptionsView() {
  return (
    <>
      <Segmented items={financeTabs} value="Subscriptions" />
      <Card className="px-5 py-12 text-center">
        <p className="text-[14px] font-semibold text-ink-tertiary">Subscription plans are not available yet</p>
        <p className="mt-1 text-[12px] text-ink-tertiary">Plans and supplier subscriptions will appear here once billing is connected.</p>
      </Card>
    </>
  );
}
