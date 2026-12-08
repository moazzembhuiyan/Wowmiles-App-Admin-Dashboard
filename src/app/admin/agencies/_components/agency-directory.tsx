"use client";

import { Check, Eye, Upload, XCircle } from "lucide-react";
import { useMemo, useState } from "react";
import { useUrlParams } from "@/lib/use-url-params";
import { useSyncedState } from "@/lib/use-synced-state";
import { PageMeta } from "@/components/layout/page-meta";
import {
  DataTable,
  FilterMenu,
  PageBody,
  Pill,
  PillTabs,
  PrimaryCell,
  RowActions,
  useToast,
  type Column,
  type MenuItem,
  type PillTone,
} from "@/components/ui";
import {
  agencyBucket,
  agencyTabs,
  ROUTE_FILTERS,
  type Agency,
  type AgencyBucket,
  type AgencyStatus,
} from "@/app/admin/agencies/_components/agency-types";
import { useAgencyActions } from "@/app/admin/agencies/_components/actions";
import { AgencySwitch } from "./agency-switch";
import { AgencyDecisionDialog, type DecisionKind } from "./agency-decision-dialog";

const statusTone: Record<AgencyStatus, PillTone> = {
  "Needs review": "warning",
  "Document unclear": "error",
  Active: "success",
  Rejected: "neutral",
  Suspended: "warning",
};

const ALL_ROUTES = "All routes";
const routeKeys = Object.keys(ROUTE_FILTERS) as (keyof typeof ROUTE_FILTERS)[];
const routeOptions = [ALL_ROUTES, ...routeKeys.map((k) => ROUTE_FILTERS[k])];

const summaryNoun: Record<AgencyBucket, string> = {
  pending: "awaiting verification",
  active: "active",
  rejected: "rejected",
};

type Props = { initialAgencies: Agency[]; counts: Record<AgencyBucket, number>; total: number; tab: AgencyBucket; route?: string };

export function AgencyDirectory({ initialAgencies, counts: serverCounts, total, tab, route }: Props) {
  const [agencies, setAgencies] = useSyncedState(initialAgencies);
  const { hrefWith, set } = useUrlParams();
  const [deciding, setDeciding] = useState<{ agency: Agency; kind: DecisionKind } | null>(null);
  const { toast, show } = useToast();
  const { approveAgency, rejectAgency, requestAgencyDocument } = useAgencyActions();

  const counts = useMemo(() => {
    const tally = { pending: 0, active: 0, rejected: 0 };
    agencies.forEach((a) => tally[agencyBucket(a)]++);
    const base = { pending: 0, active: 0, rejected: 0 };
    initialAgencies.forEach((a) => base[agencyBucket(a)]++);
    return Object.fromEntries(
      agencyTabs.map((t) => [t.key, (serverCounts[t.key] + tally[t.key] - base[t.key]).toLocaleString("en")]),
    ) as Record<AgencyBucket, string>;
  }, [agencies, initialAgencies, serverCounts]);

  // Search, route and tab are applied by the server; this only drops rows already decided on this page.
  const rows = useMemo(() => agencies.filter((a) => agencyBucket(a) === tab), [agencies, tab]);

  const setStatus = async (agency: Agency, status: AgencyStatus, message: string, call: () => Promise<{ ok: boolean; error?: string }>) => {
    const res = await call();
    if (!res.ok) return show(res.error ?? "Could not save this change.");
    setAgencies((list) => list.map((a) => (a.id === agency.id ? { ...a, status, showInPendingView: false } : a)));
    show(message);
  };

  const menuItems = (a: Agency): MenuItem[] => [
    { label: "View details", icon: Eye, href: `/admin/agencies/${a.id}` },
    ...(a.status !== "Active" && a.status !== "Suspended"
      ? [{ label: "Approve agency", icon: Check, onClick: () => setStatus(a, "Active", `${a.name} approved. ${a.agents} agent accounts activated.`, () => approveAgency(a.id)) }]
      : []),
    ...(agencyBucket(a) === "pending"
      ? [{ label: "Ask for a document", icon: Upload, onClick: () => setDeciding({ agency: a, kind: "document" }) }]
      : []),
    ...(a.status !== "Rejected" && a.status !== "Suspended"
      ? [{ label: a.status === "Active" ? "Revoke approval" : "Reject", icon: XCircle, danger: true, divider: true, onClick: () => setDeciding({ agency: a, kind: "reject" }) }]
      : []),
  ];

  const columns: Column<Agency>[] = [
    { header: "Agency", cell: (a) => <PrimaryCell title={a.name} sub={a.location} href={`/admin/agencies/${a.id}`} /> },
    { header: "Verification route", cell: (a) => a.verificationRoute },
    { header: "Submitted", cell: (a) => a.submitted },
    { header: "Agents", cell: (a) => a.agents },
    { header: "Status", cell: (a) => <Pill tone={statusTone[a.status]}>{a.status}</Pill> },
  ];

  return (
    <PageBody>
      <PageMeta title="Agencies" subtitle={`${total.toLocaleString("en")} registered · ${serverCounts.pending.toLocaleString("en")} awaiting verification`} />
      <AgencySwitch active="Agencies" />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <PillTabs
          label="Agency status"
          value={tab}
          tabs={agencyTabs.map((t) => ({ key: t.key, label: t.label, count: counts[t.key], href: hrefWith({ tab: t.key }) }))}
        />
        <FilterMenu
          heading="Verification route"
          options={routeOptions}
          value={(route && ROUTE_FILTERS[route as keyof typeof ROUTE_FILTERS]) || ALL_ROUTES}
          onChange={(v) => set({ route: routeKeys.find((k) => ROUTE_FILTERS[k] === v) })}
        />
      </div>

      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(a) => a.id}
        empty={`No agencies ${summaryNoun[tab]}.`}
        actions={(a) => (
          <RowActions
            viewHref={`/admin/agencies/${a.id}`}
            viewLabel={`Review ${a.name}`}
            menuLabel={`More actions for ${a.name}`}
            items={menuItems(a)}
          />
        )}
      />

      <AgencyDecisionDialog
        kind={deciding?.kind ?? null}
        agencyName={deciding?.agency.name ?? ""}
        approved={deciding?.agency.status === "Active"}
        onClose={() => setDeciding(null)}
        onSubmit={(kind, note) => {
          const d = deciding;
          setDeciding(null);
          if (!d) return;
          if (kind === "reject") void setStatus(d.agency, "Rejected", d.agency.status === "Active" ? `${d.agency.name} approval revoked.` : `${d.agency.name} rejected.`, () => rejectAgency(d.agency.id, note));
          else void setStatus(d.agency, "Document unclear", `Document request sent to ${d.agency.contactName}.`, () => requestAgencyDocument(d.agency.id, note));
        }}
      />
      {toast}
    </PageBody>
  );
}
