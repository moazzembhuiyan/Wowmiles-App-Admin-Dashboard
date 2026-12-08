"use client";

import { Alert } from "antd";
import ErrorState from "@/components/shared/ErrorState";
import PageHeader from "@/components/shared/PageHeader";
import StatCard, { type StatTone } from "@/components/shared/StatCard";
import SkeletonCard, { SkeletonGrid } from "@/components/SkeletonCard/SkeletonCard";
import { useGetAdminOverviewQuery } from "@/redux/api/dashboardApi";
import { compact, eur, plural } from "@/utils/format";
import AttentionList from "./AttentionList";

/** Redeemed share above 100% means older miles were spent in the period, so it is capped. */
const redeemedOfEarned = (pct: number) => `${Math.min(pct, 100)}% of earned miles`;

export default function DashboardContainer() {
  const { data, isLoading, isError, error, refetch } = useGetAdminOverviewQuery(undefined, {
    refetchOnFocus: true,
  });

  if (isLoading)
    return (
      <div className="space-y-5">
        <SkeletonGrid count={8} />
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
          <SkeletonCard rows={8} />
          <SkeletonCard rows={5} />
        </div>
      </div>
    );
  if (isError || !data) return <ErrorState error={error} onRetry={refetch} />;

  const o = data.data;
  const m = o.miles;

  const metrics: { label: string; value: string; detail: string; tone?: StatTone }[] = [
    {
      label: "Awaiting supplier",
      value: String(o.awaitingSupplier.count),
      detail: `bookings · ${o.awaitingSupplier.overdue} over ${o.awaitingSupplier.overdueDays} days old`,
      tone: o.awaitingSupplier.overdue ? "warning" : undefined,
    },
    {
      label: "Agencies to verify",
      value: String(o.agencies.toVerify.count),
      detail: o.agencies.toVerify.count
        ? `oldest waiting ${plural(o.agencies.toVerify.oldestWaitingDays, "day")}`
        : "none waiting",
      tone: o.agencies.toVerify.count ? "warning" : undefined,
    },
    { label: "Miles outstanding", value: compact(m.outstanding), detail: `${eur(m.outstandingEurMinor)} liability` },
    { label: "Miles pending", value: compact(m.pending), detail: `${eur(m.pendingEurMinor)} awaiting release` },
    { label: "Miles issued", value: compact(m.issued), detail: `lifetime · ${eur(m.issuedEurMinor)}` },
    { label: "Miles redeemed", value: compact(m.redeemed), detail: redeemedOfEarned(m.redeemedPct) },
    {
      label: "Wallets in debit",
      value: String(o.inDebit.wallets),
      detail: `${compact(o.inDebit.miles)} miles owed`,
      tone: o.inDebit.wallets ? "danger" : undefined,
    },
    {
      label: "Active campaigns",
      value: String(o.campaigns.active),
      detail: `${o.campaigns.pendingApproval} awaiting approval`,
    },
  ];

  const fundHealth = [
    { label: "Miles outstanding", value: eur(m.outstandingEurMinor) },
    { label: "Miles pending release", value: eur(m.pendingEurMinor) },
    { label: "Miles issued, lifetime", value: eur(m.issuedEurMinor) },
    { label: "Wallets in debit", value: `${compact(o.inDebit.miles)} miles`, negative: o.inDebit.miles > 0 },
  ];

  return (
    <div>
      <PageHeader title="Overview" subtitle="What needs doing today, and the state of the miles fund." />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <StatCard key={metric.label} {...metric} />
        ))}
      </div>

      <div className="mt-5 grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <AttentionList items={o.attention} />
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-1">
          <section className="rounded-2xl border border-hairline bg-surface p-5 shadow-card">
            <h3 className="mb-4 text-base font-semibold text-ink">Fund health</h3>
            <dl className="space-y-3">
              {fundHealth.map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-4">
                  <dt className="text-ink-tertiary">{row.label}</dt>
                  <dd className={row.negative ? "font-semibold text-error-ink" : "font-semibold text-ink"}>{row.value}</dd>
                </div>
              ))}
            </dl>
          </section>
          <Alert
            type="info"
            showIcon
            title="Miles never expire"
            description="Outstanding miles stay a liability until redeemed. Breakage cannot be assumed."
          />
        </div>
      </div>
    </div>
  );
}
