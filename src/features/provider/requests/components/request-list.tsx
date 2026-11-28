"use client";

import { useMemo, useState } from "react";
import { useGlobalSearch } from "@/components/layout/search-context";
import { FilterMenu, PageBody, PillTabs, useToast } from "@/components/ui";
import type { ProviderRequest, RequestStatus } from "../data/requests";
import { RequestDialogs, type RequestDialogState } from "./request-dialogs";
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

const EMPTY_MESSAGE: Record<TabKey, string> = {
  "Awaiting you": "You are all caught up",
  Upcoming: "No upcoming bookings",
  Issued: "No vouchers issued yet",
  Disputed: "No disputes",
};

export function RequestList({ rows, nextDue }: { rows: ProviderRequest[]; nextDue: number | null }) {
  const { search } = useGlobalSearch();
  const [tab, setTab] = useState<TabKey>("Awaiting you");
  const [experience, setExperience] = useState(ALL_EXPERIENCES);
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState<RequestDialogState | null>(null);
  const { toast, show } = useToast();

  const experienceOptions = useMemo(
    () => [ALL_EXPERIENCES, ...Array.from(new Set(rows.map((r) => r.experience))).sort()],
    [rows],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter(
      (r) =>
        r.status === tab &&
        (experience === ALL_EXPERIENCES || r.experience === experience) &&
        (!q || `${r.publicId} ${r.agent} ${r.agency} ${r.experience}`.toLowerCase().includes(q)),
    );
  }, [rows, tab, experience, search]);

  const onDone = (message: string) => {
    setDialog(null);
    show(message);
  };

  return (
    <PageBody className="gap-5">
      <RequestStats rows={rows} nextDue={nextDue} />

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
          options={experienceOptions}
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

      <RequestDialogs dialog={dialog} onClose={() => setDialog(null)} onDone={onDone} />
      {toast}
    </PageBody>
  );
}
