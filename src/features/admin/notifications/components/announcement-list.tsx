"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useGlobalSearch } from "@/components/layout/search-context";
import { ConfirmModal, DataTable, Pill, PrimaryCell, RowActions, Segmented, useToast, type Column } from "@/components/ui";
import { cancelAnnouncement, deleteAnnouncement, sendAnnouncement } from "@/features/admin/notifications/actions";
import { notificationTabs, type Announcement } from "@/features/admin/notifications/types";
import { AnnouncementDetails } from "./announcement-details";

const columns: Column<Announcement>[] = [
  { header: "Announcement", cell: (a) => <PrimaryCell title={a.title} sub={a.type} /> },
  { header: "Audience", cell: (a) => <span className="text-ink-tertiary">{a.audience}</span> },
  { header: "Channel", cell: (a) => <span className="text-ink-tertiary">{a.channel}</span> },
  { header: "Sent", cell: (a) => <span className="whitespace-nowrap text-ink-tertiary">{a.sent}</span> },
  { header: "Opened", cell: (a) => <Pill tone={a.openedTone}>{a.opened}</Pill> },
];

export function AnnouncementList({ rows, total: allTotal }: { rows: Announcement[]; total: number }) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const { search } = useGlobalSearch();
  const { toast, show } = useToast();
  const [page, setPage] = useState(1);
  const [viewing, setViewing] = useState<Announcement | null>(null);
  const [deleting, setDeleting] = useState<Announcement | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => !q || `${r.title} ${r.type} ${r.audience} ${r.channel}`.toLowerCase().includes(q));
  }, [rows, search]);

  const act = (call: () => Promise<{ ok: true } | { ok: false; error: string }>, done: string) =>
    startTransition(async () => {
      const res = await call();
      show(res.ok ? done : res.error);
      if (res.ok) router.refresh();
    });

  return (
    <>
      <Segmented items={notificationTabs} value="Sent" />
      <DataTable
        columns={columns}
        rows={filtered}
        rowKey={(a) => a.id}
        empty="No matching announcements"
        paging={{ page, onChange: setPage }}
        summary={(shown, total) => `Showing ${shown} of ${search ? total : allTotal} announcements`}
        actions={(a) => (
          <RowActions
            viewLabel="View announcement"
            onView={() => setViewing(a)}
            items={[
              { label: "View details", onClick: () => setViewing(a) },
              ...(a.status === "draft" || a.status === "scheduled" ? [{ label: "Edit", onClick: () => router.push(`/notifications/${a.id}/edit`) }] : []),
              ...(a.status === "draft" ? [{ label: "Send now", onClick: () => act(() => sendAnnouncement(a.id), "Announcement sent") }] : []),
              ...(a.status === "scheduled" ? [{ label: "Cancel schedule", onClick: () => act(() => cancelAnnouncement(a.id), "Schedule cancelled") }] : []),
              ...(a.status === "draft" ? [{ label: "Delete", danger: true, onClick: () => setDeleting(a) }] : []),
            ]}
          />
        )}
      />
      {deleting && (
        <ConfirmModal
          danger
          title="Delete announcement?"
          body={`"${deleting.title}" is deleted for good. Drafts cannot be recovered.`}
          confirmLabel="Delete announcement"
          onCancel={() => setDeleting(null)}
          onConfirm={() => {
            const target = deleting;
            setDeleting(null);
            act(() => deleteAnnouncement(target.id), "Announcement deleted");
          }}
        />
      )}
      {viewing && <AnnouncementDetails announcement={viewing} onClose={() => setViewing(null)} />}
      {toast}
    </>
  );
}
