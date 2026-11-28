"use client";

import { Check, Clock, Eye, Upload, XCircle } from "lucide-react";
import { useMemo, useState } from "react";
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
  agencies as initialAgencies,
  agencyBucket,
  agencyTabs,
  type Agency,
  type AgencyBucket,
  type AgencyStatus,
} from "@/features/admin/agencies/data/agency";
import { AgencySwitch } from "./agency-switch";
import { SuspendAgencyDialog } from "./suspend-agency-dialog";
import { adjustedTabCounts } from "./tab-counts";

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

export function AgencyDirectory() {
  const [agencies, setAgencies] = useState(initialAgencies);
  const [tab, setTab] = useState<AgencyBucket>("pending");
  const [route, setRoute] = useState(routeFilters[0]);
  const [page, setPage] = useState(1);
  const [suspending, setSuspending] = useState<Agency | null>(null);
  const { search } = useGlobalSearch();
  const { toast, show } = useToast();

  const counts = useMemo(
    () => adjustedTabCounts(agencyTabs, agencies, initialAgencies, agencyBucket),
    [agencies],
  );

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return agencies.filter((a) => {
      if (agencyBucket(a) !== tab) return false;
      if (route !== routeFilters[0] && !a.verificationRoute.toLowerCase().includes(route.toLowerCase())) return false;
      return !q || `${a.name} ${a.location} ${a.verificationRoute}`.toLowerCase().includes(q);
    });
  }, [agencies, tab, route, search]);

  const setStatus = (agency: Agency, status: AgencyStatus, message: string) => {
    setAgencies((list) =>
      list.map((a) => (a.id === agency.id ? { ...a, status, showInPendingView: false } : a)),
    );
    show(message);
  };

  const menuItems = (a: Agency): MenuItem[] => [
    { label: "View details", icon: Eye, href: `/agencies/${a.id}` },
    ...(a.status !== "Active"
      ? [{ label: "Approve agency", icon: Check, onClick: () => setStatus(a, "Active", `${a.name} approved. ${a.agents} agent accounts activated.`) }]
      : []),
    ...(agencyBucket(a) === "pending"
      ? [{ label: "Ask for a document", icon: Upload, onClick: () => setStatus(a, "Document unclear", `Document request sent to ${a.contactName}.`) }]
      : []),
    ...(a.status === "Active" ? [{ label: "Suspend", icon: Clock, onClick: () => setSuspending(a) }] : []),
    ...(a.status !== "Rejected" && a.status !== "Suspended"
      ? [{ label: "Reject", icon: XCircle, danger: true, divider: true, onClick: () => setStatus(a, "Rejected", `${a.name} rejected.`) }]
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
      <PageMeta title="Agencies" subtitle="1,240 registered · 12 awaiting verification" />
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

      <SuspendAgencyDialog
        agency={suspending}
        onClose={() => setSuspending(null)}
        onConfirm={(a) => {
          setStatus(a, "Suspended", `${a.name} suspended.`);
          setSuspending(null);
        }}
      />
      {toast}
    </PageBody>
  );
}
