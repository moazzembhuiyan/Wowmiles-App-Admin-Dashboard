"use client";

import { CircleCheck, Eye, Plus, RotateCcw } from "lucide-react";
import { useMemo, useState } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { useGlobalSearch } from "@/components/layout/search-context";
import {
  Button,
  ConfirmModal,
  DataTable,
  FilterMenu,
  PageBody,
  PillTabs,
  PrimaryCell,
  RowActions,
  useToast,
  type Column,
  type MenuItem,
} from "@/components/ui";
import { aboutOptions, requests as seed, tabOf, type SupportRequest, type SupportTab } from "../data/support";
import { NewRequestDialog, type NewRequest } from "./new-request-dialog";
import { RequestStatusPill } from "./request-status";

const TABS: SupportTab[] = ["All", "Open", "Closed"];
const FILTER_ALL = "Any topic";
const PAGE_SIZE = 5;

const columns: Column<SupportRequest>[] = [
  { header: "Subject", cell: (r) => <PrimaryCell title={r.subject} sub={r.id} href={`/vendor/support/${r.id}`} />, className: "min-w-[260px]" },
  { header: "About", cell: (r) => r.about, className: "text-ink-tertiary" },
  { header: "Opened", cell: (r) => r.opened, className: "whitespace-nowrap text-ink-tertiary" },
  { header: "Last reply", cell: (r) => r.lastReply, className: "whitespace-nowrap text-ink-tertiary" },
  { header: "Status", cell: (r) => <RequestStatusPill status={r.status} /> },
];

export function RequestList() {
  const { search } = useGlobalSearch();
  const { toast, show } = useToast();
  const [rows, setRows] = useState<SupportRequest[]>(seed);
  const [tab, setTab] = useState<SupportTab>("All");
  const [topic, setTopic] = useState(FILTER_ALL);
  const [page, setPage] = useState(1);
  const [composing, setComposing] = useState(false);
  const [closing, setClosing] = useState<SupportRequest | null>(null);

  const tabs = TABS.map((t) => ({
    key: t,
    label: t,
    count: t === "All" ? rows.length : rows.filter((r) => tabOf(r.status) === t).length,
  }));

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter(
      (r) =>
        (tab === "All" || tabOf(r.status) === tab) &&
        (topic === FILTER_ALL || r.about === topic) &&
        (!q || [r.subject, r.id, r.about].some((v) => v.toLowerCase().includes(q))),
    );
  }, [rows, tab, topic, search]);

  const setStatus = (id: string, status: SupportRequest["status"]) =>
    setRows((list) => list.map((r) => (r.id === id ? { ...r, status } : r)));

  function menuFor(r: SupportRequest): MenuItem[] {
    const items: MenuItem[] = [{ label: "View conversation", icon: Eye, href: `/vendor/support/${r.id}` }];
    if (r.status === "Closed") {
      items.push({
        label: "Reopen request",
        icon: RotateCcw,
        onClick: () => {
          setStatus(r.id, "Open");
          show(`${r.id} reopened.`);
        },
      });
    } else {
      items.push({ label: "Close request", icon: CircleCheck, onClick: () => setClosing(r) });
    }
    return items;
  }

  function create({ subject, about, message }: NewRequest) {
    const id = `SUP-2026-${215 + rows.length - seed.length}`;
    setRows((list) => [{ id, subject, about, message, opened: "Today", lastReply: "You, just now", status: "Waiting on Beverly" }, ...list]);
    setComposing(false);
    setTab("All");
    setPage(1);
    show(`Request ${id} sent to Beverly.`);
  }

  return (
    <>
      <PageMeta
        title="Support"
        subtitle="Everything you have asked Beverly, in one place"
        actions={
          <Button variant="primary" onClick={() => setComposing(true)}>
            <Plus size={16} /> <span className="hidden sm:inline">New request</span>
          </Button>
        }
      />
      <PageBody className="gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <PillTabs
            tabs={tabs}
            value={tab}
            label="Request status"
            onChange={(key) => {
              setTab(key as SupportTab);
              setPage(1);
            }}
          />
          <FilterMenu
            heading="About"
            options={[FILTER_ALL, ...aboutOptions]}
            value={topic}
            onChange={(v) => {
              setTopic(v);
              setPage(1);
            }}
          />
        </div>
        <DataTable
          columns={columns}
          rows={filtered}
          rowKey={(r) => r.id}
          empty="No matching requests"
          noun="requests"
          paging={{ page, onChange: setPage, pageSize: PAGE_SIZE }}
          actions={(r) => <RowActions viewHref={`/vendor/support/${r.id}`} viewLabel={`View ${r.id}`} menuLabel={`Actions for ${r.id}`} items={menuFor(r)} />}
        />
      </PageBody>

      {composing && <NewRequestDialog onClose={() => setComposing(false)} onSubmit={create} />}
      {closing && (
        <ConfirmModal
          title="Close request?"
          body={`${closing.subject} will be marked closed. You can reopen it later if you still need help.`}
          confirmLabel="Close request"
          onCancel={() => setClosing(null)}
          onConfirm={() => {
            setStatus(closing.id, "Closed");
            show(`${closing.id} closed.`);
            setClosing(null);
          }}
        />
      )}
      {toast}
    </>
  );
}
