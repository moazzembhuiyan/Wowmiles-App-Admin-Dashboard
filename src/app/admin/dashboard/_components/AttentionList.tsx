"use client";

import { Button, Empty, Tag } from "antd";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { AdminOverview } from "@/redux/api/dashboardApi";
import { ageInDays } from "@/utils/format";

const ATTENTION: Record<string, { title: string; unit: string; href: string }> = {
  overdue_reservations: { title: "Suppliers not responding", unit: "overdue bookings", href: "/admin/bookings" },
  shortfalls_open: { title: "Open shortfalls", unit: "shortfalls", href: "/admin/loyalty/flagged" },
  appeals_due: { title: "Appeals past decision window", unit: "appeals", href: "/admin/bookings/appeals" },
  supplier_applications: { title: "Supplier applications", unit: "applications waiting", href: "/admin/vendors" },
  kyc_pending: { title: "Agency verification", unit: "agencies waiting", href: "/admin/agencies" },
  appeals_open: { title: "Open appeals", unit: "appeals", href: "/admin/bookings/appeals" },
  redemptions_overdue: { title: "Provider not confirming", unit: "redemptions overdue", href: "/admin/rewards/redemptions" },
  earn_rate_pending: { title: "Earn rate changes", unit: "pending approval", href: "/admin/vendors" },
  campaigns_pending: { title: "Campaign approval", unit: "campaigns submitted", href: "/admin/campaigns" },
  rewards_pending: { title: "Reward approval", unit: "rewards submitted", href: "/admin/rewards" },
  support_open: { title: "Support tickets", unit: "open tickets", href: "/admin/support" },
};

// No queue or moderation screens exist for these yet.
const HIDDEN = new Set(["review_queue_open", "reports_open"]);
const COLLAPSED = 5;
const SEVERITY_COLOR = { high: "error", medium: "warning", low: "default" } as const;

export default function AttentionList({ items }: { items: AdminOverview["attention"] }) {
  const [showAll, setShowAll] = useState(false);
  const rows = items.filter((a) => !HIDDEN.has(a.key) && a.count > 0);
  const visible = showAll ? rows : rows.slice(0, COLLAPSED);

  return (
    <section className="rounded-2xl border border-hairline bg-surface shadow-card">
      <header className="flex items-center justify-between border-b border-hairline px-5 py-4">
        <h3 className="text-base font-semibold text-ink">Needs your attention</h3>
        <span className="text-sm text-ink-tertiary">{rows.length} items</span>
      </header>
      {rows.length === 0 ? (
        <Empty className="!py-10" description="Nothing is waiting for you right now." />
      ) : (
        <ul>
          {visible.map((a) => {
            const meta = ATTENTION[a.key] ?? { title: a.key.replaceAll("_", " "), unit: "items", href: "/admin/dashboard" };
            return (
              <li key={a.key} className="border-b border-hairline last:border-0">
                <Link href={meta.href} className="flex items-center gap-4 px-5 py-4 hover:bg-canvas">
                  <Tag color={SEVERITY_COLOR[a.severity]} className="!m-0 capitalize">
                    {a.severity}
                  </Tag>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-ink">{meta.title}</span>
                    <span className="block text-sm text-ink-tertiary">
                      {a.count} {meta.unit}
                    </span>
                  </span>
                  <span className="text-sm text-ink-tertiary">{ageInDays(a.oldestAt)}</span>
                  <ChevronRight size={18} className="text-ink-tertiary" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
      {rows.length > COLLAPSED && (
        <div className="border-t border-hairline px-5 py-3 text-center">
          <Button type="link" onClick={() => setShowAll((v) => !v)}>
            {showAll ? "Show fewer" : `Show all ${rows.length}`}
          </Button>
        </div>
      )}
    </section>
  );
}
