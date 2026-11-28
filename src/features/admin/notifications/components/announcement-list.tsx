"use client";

import { useMemo, useState } from "react";
import { useGlobalSearch } from "@/components/layout/search-context";
import { DataTable, Pill, PrimaryCell, RowActions, Segmented, useToast, type Column } from "@/components/ui";
import {
  announcements as seed,
  announcementTotal,
  notificationTabs,
  type Announcement,
} from "@/features/admin/notifications/data/notifications";
import { AnnouncementDetails } from "./announcement-details";

const columns: Column<Announcement>[] = [
  { header: "Announcement", cell: (a) => <PrimaryCell title={a.title} sub={a.type} /> },
  { header: "Audience", cell: (a) => <span className="text-ink-tertiary">{a.audience}</span> },
  { header: "Channel", cell: (a) => <span className="text-ink-tertiary">{a.channel}</span> },
  { header: "Sent", cell: (a) => <span className="whitespace-nowrap text-ink-tertiary">{a.sent}</span> },
  { header: "Opened", cell: (a) => <Pill tone={a.openedTone}>{a.opened}</Pill> },
];

export function AnnouncementList() {
  const { search } = useGlobalSearch();
  const { toast, show } = useToast();
  const [rows, setRows] = useState(seed);
  const [page, setPage] = useState(1);
  const [viewing, setViewing] = useState<Announcement | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => !q || `${r.title} ${r.type} ${r.audience} ${r.channel}`.toLowerCase().includes(q));
  }, [rows, search]);

  const duplicate = (a: Announcement) => {
    setRows((all) => [
      { ...a, id: `${a.id}-copy-${all.length}`, title: `${a.title} (copy)`, sent: "Draft", opened: "—", openedTone: "success" },
      ...all,
    ]);
    show("Duplicated as a draft");
  };

  const remove = (a: Announcement) => {
    setRows((all) => all.filter((x) => x.id !== a.id));
    show("Announcement deleted");
  };

  return (
    <>
      <Segmented items={notificationTabs} value="Sent" />
      <DataTable
        columns={columns}
        rows={filtered}
        rowKey={(a) => a.id}
        empty="No matching announcements"
        paging={{ page, onChange: setPage }}
        summary={(shown, total) => `Showing ${shown} of ${search ? total : announcementTotal} announcements`}
        actions={(a) => (
          <RowActions
            viewLabel="View announcement"
            onView={() => setViewing(a)}
            items={[
              { label: "View details", onClick: () => setViewing(a) },
              { label: "Duplicate", onClick: () => duplicate(a) },
              { label: "Delete", danger: true, onClick: () => remove(a) },
            ]}
          />
        )}
      />
      {viewing && <AnnouncementDetails announcement={viewing} onClose={() => setViewing(null)} />}
      {toast}
    </>
  );
}
