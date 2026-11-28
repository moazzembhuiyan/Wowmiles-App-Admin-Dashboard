"use client";

import { Check, Eye, Upload, XCircle } from "lucide-react";
import { useMemo, useState } from "react";
import { useSyncedState } from "@/lib/use-synced-state";
import { PageMeta } from "@/components/layout/page-meta";
import { useGlobalSearch } from "@/components/layout/search-context";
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
  type Agency,
  type AgencyBucket,
  type AgencyStatus,
} from "@/features/admin/agencies/agency-types";
import { approveAgency, rejectAgency, requestAgencyDocument } from "@/features/admin/agencies/actions";
import { AgencySwitch } from "./agency-switch";
import { AgencyDecisionDialog, type DecisionKind } from "./agency-decision-dialog";

const statusTone: Record<AgencyStatus, PillTone> = {
  "Needs review": "warning",
  "Document unclear": "error",
  Active: "success",
  Rejected: "neutral",
  Suspended: "brand",
};

const routeFilters = ["All routes", "IATA", "VAT", "Trade licence", "Chamber of Commerce"];

const summaryNoun: Record<AgencyBucket, string> = {
  pending: "awaiting verification",
  active: "active agencies",
  rejected: "rejected agencies",
};

type Props = { initialAgencies: Agency[]; counts: Record<AgencyBucket, number>; total: number };

export function AgencyDirectory({ initialAgencies, counts: serverCounts, total }: Props) {
  const [agencies, setAgencies] = useSyncedState(initialAgencies);
  const [tab, setTab] = useState<AgencyBucket>("pending");
  const [route, setRoute] = useState(routeFilters[0]);
  const [page, setPage] = useState(1);
  const [deciding, setDeciding] = useState<{ agency: Agency; kind: DecisionKind } | null>(null);
  const { search } = useGlobalSearch();
  const { toast, show } = useToast();

  const counts = useMemo(() => {
    const tally = { pending: 0, active: 0, rejected: 0 };
    agencies.forEach((a) => tally[agencyBucket(a)]++);
    const base = { pending: 0, active: 0, rejected: 0 };
    initialAgencies.forEach((a) => base[agencyBucket(a)]++);
    return Object.fromEntries(
      agencyTabs.map((t) => [t.key, (serverCounts[t.key] + tally[t.key] - base[t.key]).toLocaleString("en")]),
    ) as Record<AgencyBucket, string>;
  }, [agencies, initialAgencies, serverCounts]);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return agencies.filter((a) => {
      if (agencyBucket(a) !== tab) return false;
      if (route !== routeFilters[0] && !a.verificationRoute.toLowerCase().includes(route.toLowerCase())) return false;
      return !q || `${a.name} ${a.location} ${a.verificationRoute}`.toLowerCase().includes(q);
    });
  }, [agencies, tab, route, search]);

  const setStatus = async (agency: Agency, status: AgencyStatus, message: string, call: () => Promise<{ ok: boolean; error?: string }>) => {
    const res = await call();
    if (!res.ok) return show(res.error ?? "Could not save this change.");
    setAgencies((list) => list.map((a) => (a.id === agency.id ? { ...a, status, showInPendingView: false } : a)));
    show(message);
  };

  const menuItems = (a: Agency): MenuItem[] => [
    { label: "View details", icon: Eye, href: `/agencies/${a.id}` },
    ...(a.status !== "Active"
      ? [{ label: "Approve agency", icon: Check, onClick: () => setStatus(a, "Active", `${a.name} approved. ${a.agents} agent accounts activated.`, () => approveAgency(a.id)) }]
      : []),
    ...(agencyBucket(a) === "pending"
      ? [{ label: "Ask for a document", icon: Upload, onClick: () => setDeciding({ agency: a, kind: "document" }) }]
      : []),
    ...(a.status !== "Rejected" && a.status !== "Suspended"
      ? [{ label: "Reject", icon: XCircle, danger: true, divider: true, onClick: () => setDeciding({ agency: a, kind: "reject" }) }]
      : []),
  ];

  const columns: Column<Agency>[] = [
    { header: "Agency", cell: (a) => <PrimaryCell title={a.name} sub={a.location} href={`/agencies/${a.id}`} /> },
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
          onChange={(k) => {
            setTab(k as AgencyBucket);
            setPage(1);
          }}
          tabs={agencyTabs.map((t) => ({ key: t.key, label: t.label, count: counts[t.key] }))}
        />
        <FilterMenu
          heading="Verification route"
          options={routeFilters}
          value={route}
          onChange={(v) => {
            setRoute(v);
            setPage(1);
          }}
        />
      </div>

      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(a) => a.id}
        paging={{ page, onChange: setPage, pageSize: 5 }}
        empty="No agencies match your filters."
        summary={(shown, total) => `Showing ${shown} of ${total} ${summaryNoun[tab]}`}
        actions={(a) => (
          <RowActions
            viewHref={`/agencies/${a.id}`}
            viewLabel={`Review ${a.name}`}
            menuLabel={`More actions for ${a.name}`}
            items={menuItems(a)}
          />
        )}
      />

      <AgencyDecisionDialog
        kind={deciding?.kind ?? null}
        agencyName={deciding?.agency.name ?? ""}
        onClose={() => setDeciding(null)}
        onSubmit={(kind, note) => {
          const d = deciding;
          setDeciding(null);
          if (!d) return;
          if (kind === "reject") void setStatus(d.agency, "Rejected", `${d.agency.name} rejected.`, () => rejectAgency(d.agency.id, note));
          else void setStatus(d.agency, "Document unclear", `Document request sent to ${d.agency.contactName}.`, () => requestAgencyDocument(d.agency.id, note));
        }}
      />
      {toast}
    </PageBody>
  );
}
