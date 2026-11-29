import { api } from "@/lib/api";
import { redeemedOfEarned } from "../redeemed-share";
import type { AttentionItem, DashboardData, Metric } from "./types";

type Overview = {
  miles: {
    issued: number;
    redeemed: number;
    pending: number;
    redeemedPct: number;
    issuedEurMinor: number;
    pendingEurMinor: number;
    outstanding: number;
    outstandingEurMinor: number;
  };
  inDebit: { wallets: number; miles: number };
  awaitingSupplier: { count: number; overdue: number; overdueDays: number; oldestWaitingDays: number };
  agencies: { toVerify: { count: number; oldestWaitingDays: number } };
  campaigns: { active: number; pendingApproval: number };
  attention: { key: string; severity: "high" | "medium" | "low"; count: number; oldestAt: string | null }[];
};

const eur = (minor: number) => `€${Math.round(minor / 100).toLocaleString("en-GB")}`;
function compact(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2).replace(/\.?0+$/, "")}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, "")}k`;
  return String(n);
}
const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;

const ATTENTION: Record<string, { title: string; unit: string; href: string }> = {
  overdue_reservations: { title: "Suppliers not responding", unit: "overdue bookings", href: "/bookings" },
  shortfalls_open: { title: "Open shortfalls", unit: "shortfalls", href: "/loyalty/flagged" },
  review_queue_open: { title: "Review queue", unit: "items to review", href: "/bookings" },
  appeals_due: { title: "Appeals past decision window", unit: "appeals", href: "/bookings/appeals" },
  supplier_applications: { title: "Supplier applications", unit: "applications waiting", href: "/vendors" },
  kyc_pending: { title: "Agency verification", unit: "agencies waiting", href: "/agencies" },
  appeals_open: { title: "Open appeals", unit: "appeals", href: "/bookings/appeals" },
  redemptions_overdue: { title: "Provider not confirming", unit: "redemptions overdue", href: "/rewards/redemptions" },
  earn_rate_pending: { title: "Earn rate changes", unit: "pending approval", href: "/vendors" },
  campaigns_pending: { title: "Campaign approval", unit: "campaigns submitted", href: "/campaigns" },
  rewards_pending: { title: "Reward approval", unit: "rewards submitted", href: "/rewards" },
  reports_open: { title: "Community reports", unit: "open reports", href: "/reports" },
  support_open: { title: "Support tickets", unit: "open tickets", href: "/support" },
};

// No queue or moderation screens exist yet.
const HIDDEN_ATTENTION = new Set(["review_queue_open", "reports_open"]);

function age(iso: string | null): string {
  if (!iso) return "now";
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  return days < 1 ? "today" : plural(days, "day");
}

export async function getDashboard(): Promise<DashboardData> {
  const { data: o } = await api<Overview>("/admin/overview");
  const m = o.miles;
  const metrics: Metric[] = [
    {
      label: "Awaiting supplier",
      value: String(o.awaitingSupplier.count),
      detail: `bookings · ${o.awaitingSupplier.overdue} over ${o.awaitingSupplier.overdueDays} days old`,
      tone: o.awaitingSupplier.overdue ? "warning" : undefined,
    },
    {
      label: "Agencies to verify",
      value: String(o.agencies.toVerify.count),
      detail: o.agencies.toVerify.count ? `oldest waiting ${plural(o.agencies.toVerify.oldestWaitingDays, "day")}` : "none waiting",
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
    { label: "Active campaigns", value: String(o.campaigns.active), detail: `${o.campaigns.pendingApproval} awaiting approval` },
  ];
  const attention: AttentionItem[] = o.attention.filter((a) => !HIDDEN_ATTENTION.has(a.key)).map((a) => {
    const meta = ATTENTION[a.key] ?? { title: a.key.replaceAll("_", " "), unit: "items", href: "/" };
    return {
      title: meta.title,
      detail: `${a.count} ${meta.unit}`,
      age: age(a.oldestAt),
      tone: a.severity === "high" ? "error" : a.severity === "medium" ? "warning" : "neutral",
      href: meta.href,
    };
  });
  return {
    metrics,
    attention,
    fundHealth: [
      { label: "Miles outstanding", value: eur(m.outstandingEurMinor) },
      { label: "Miles pending release", value: eur(m.pendingEurMinor) },
      { label: "Miles issued, lifetime", value: eur(m.issuedEurMinor) },
      { label: "Wallets in debit", value: `${compact(o.inDebit.miles)} miles`, tone: o.inDebit.miles ? "negative" : undefined },
    ],
  };
}
