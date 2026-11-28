"use client";

import { useMemo, useState } from "react";
import { useGlobalSearch } from "@/components/layout/search-context";
import { DataTable, Pill, PrimaryCell, RowActions, Segmented, type Column } from "@/components/ui";
import { notificationTabs, type Template } from "@/features/admin/notifications/types";
import { TemplateEditor } from "./template-editor";

const columns: Column<Template>[] = [
  { header: "Template", cell: (t) => <PrimaryCell title={t.name} sub={t.detail} /> },
  { header: "Trigger", cell: (t) => <Pill tone={t.trigger === "Automatic" ? "brand" : "neutral"}>{t.trigger}</Pill> },
  { header: "Channel", cell: (t) => <span className="text-ink-tertiary">{t.channel}</span> },
  { header: "Category", cell: (t) => <span className="text-ink-tertiary">{t.audience}</span> },
  { header: "Placeholders", cell: (t) => <span className="text-ink-tertiary">{t.used}</span> },
];

export function TemplateList({ rows, total: allTotal }: { rows: Template[]; total: number }) {
  const { search } = useGlobalSearch();
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<Template | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => !q || `${r.name} ${r.detail} ${r.channel} ${r.audience}`.toLowerCase().includes(q));
  }, [rows, search]);

  return (
    <>
      <Segmented items={notificationTabs} value="Templates" />
      <DataTable
        columns={columns}
        rows={filtered}
        rowKey={(t) => t.id}
        empty="No matching templates"
        paging={{ page, onChange: setPage }}
        summary={(shown, total) => `Showing ${shown} of ${search ? total : allTotal} templates`}
        actions={(t) => (
          <RowActions
            items={[
              { label: "View wording", onClick: () => setEditing(t) },
            ]}
          />
        )}
      />
      {editing && (
        <TemplateEditor template={editing} onClose={() => setEditing(null)} />
      )}
    </>
  );
}
