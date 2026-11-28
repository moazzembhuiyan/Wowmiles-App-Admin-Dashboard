"use client";

import { useMemo, useState } from "react";
import { useGlobalSearch } from "@/components/layout/search-context";
import { FilterMenu, PageBody, PillTabs, useToast } from "@/components/ui";
import { firstName, requests, type ProviderRequest, type RequestStatus } from "../data/requests";
import { RequestDialogs, type RequestDecision, type RequestDialogState } from "./request-dialogs";
import { RequestStats } from "./request-stats";
import { RequestTable } from "./request-table";

type TabKey = RequestStatus;

const TABS: { key: TabKey; label: string }[] = [
  { key: "Awaiting you", label: "Awaiting you" },
  { key: "Upcoming", label: "Upcoming" },
  { key: "Issued", label: "Issued" },
  { key: "Disputed", label: "Disputes" },
];
const ALL_EXPERIENCES = "All experiences";
const EXPERIENCE_OPTIONS = [ALL_EXPERIENCES, ...Array.from(new Set(requests.map((r) => r.experience))).sort()];

const EMPTY_MESSAGE: Record<TabKey, string> = {
  "Awaiting you": "You are all caught up",
  Upcoming: "No upcoming bookings",
  Issued: "No vouchers issued yet",
  Disputed: "No disputes",
};

/** A rejected request leaves the queue; confirming moves it to Upcoming. */
type Override = RequestStatus | "removed";

export function RequestList() {
  const { search } = useGlobalSearch();
  const [tab, setTab] = useState<TabKey>("Awaiting you");
  const [experience, setExperience] = useState(ALL_EXPERIENCES);
  const [page, setPage] = useState(1);
  const [overrides, setOverrides] = useState<Record<string, Override>>({});
  const [dialog, setDialog] = useState<RequestDialogState | null>(null);
  const { toast, show } = useToast();

  const rows = useMemo(
    () =>
      requests
        .filter((r) => overrides[r.id] !== "removed")
        .map((r): ProviderRequest => ({ ...r, status: (overrides[r.id] as RequestStatus | undefined) ?? r.status })),
    [overrides],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter(
      (r) =>
        r.status === tab &&
        (experience === ALL_EXPERIENCES || r.experience === experience) &&
        (!q || `${r.id} ${r.agent} ${r.agency} ${r.experience}`.toLowerCase().includes(q)),
    );
  }, [rows, tab, experience, search]);

  const resolve = (request: ProviderRequest, override: Override | null, message: string) => {
    if (override) setOverrides((o) => ({ ...o, [request.id]: override }));
    setDialog(null);
    show(message);
  };

  const onDecide: RequestDecision = {
    confirm: (r) => resolve(r, "Upcoming", `${r.id} confirmed. ${firstName(r)} has been notified.`),
    change: (r) => resolve(r, null, `Change request sent to ${firstName(r)}.`),
    attended: (r) => resolve(r, "Issued", `${r.id} marked as attended. It moves to your next settlement.`),
    dispute: (r) => resolve(r, "Disputed", `Dispute opened for ${r.id}. Beverly will review it.`),
    reject: (r) => resolve(r, "removed", `${r.id} rejected. ${r.miles.toLocaleString("en")} miles returned to ${firstName(r)}.`),
  };

  return (
    <PageBody className="gap-5">
      <RequestStats rows={rows} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <PillTabs
          label="Request status"
          value={tab}
          onChange={(key) => {
            setTab(key as TabKey);
            setPage(1);
          }}
          tabs={TABS.map(({ key, label }) => ({ key, label, count: rows.filter((r) => r.status === key).length }))}
        />
        <FilterMenu
          heading="Experience"
          options={EXPERIENCE_OPTIONS}
          value={experience}
          onChange={(value) => {
            setExperience(value);
            setPage(1);
          }}
        />
      </div>

      <RequestTable
        rows={filtered}
        page={page}
        onPageChange={setPage}
        onDecide={setDialog}
        empty={search.trim() ? "No requests match your search" : EMPTY_MESSAGE[tab]}
      />

      <RequestDialogs dialog={dialog} onClose={() => setDialog(null)} onDecide={onDecide} />
      {toast}
    </PageBody>
  );
}
