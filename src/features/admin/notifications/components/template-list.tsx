"use client";

import { useMemo, useState } from "react";
import { useGlobalSearch } from "@/components/layout/search-context";
import { DataTable, Pill, PrimaryCell, RowActions, Segmented, useToast, type Column } from "@/components/ui";
import {
  notificationTabs,
  templates as seed,
  templateTotal,
  type Template,
} from "@/features/admin/notifications/data/notifications";
import { TemplateEditor } from "./template-editor";

const columns: Column<Template>[] = [
  { header: "Template", cell: (t) => <PrimaryCell title={t.name} sub={t.detail} /> },
  { header: "Trigger", cell: (t) => <Pill tone={t.trigger === "Automatic" ? "brand" : "neutral"}>{t.trigger}</Pill> },
  { header: "Channel", cell: (t) => <span className="text-ink-tertiary">{t.channel}</span> },
  { header: "Audience", cell: (t) => <span className="text-ink-tertiary">{t.audience}</span> },
  { header: "Used", cell: (t) => t.used },
];

export function TemplateList() {
  const { search } = useGlobalSearch();
  const { toast, show } = useToast();
  const [rows, setRows] = useState(seed);
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<Template | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => !q || `${r.name} ${r.detail} ${r.channel} ${r.audience}`.toLowerCase().includes(q));
  }, [rows, search]);

  const duplicate = (t: Template) => {
    setRows((all) => [{ ...t, id: `${t.id}-c${all.length}`, name: `${t.name} (copy)`, used: "0" }, ...all]);
    show("Template duplicated");
  };

  const remove = (t: Template) => {
    setRows((all) => all.filter((x) => x.id !== t.id));
    show("Template deleted");
  };

  return (
    <>
      <Segmented items={notificationTabs} value="Templates" />
      <DataTable
        columns={columns}
        rows={filtered}
        rowKey={(t) => t.id}
        empty="No matching templates"
        paging={{ page, onChange: setPage }}
        summary={(shown, total) => `Showing ${shown} of ${search ? total : templateTotal} templates`}
        actions={(t) => (
          <RowActions
            items={[
              { label: "Edit wording", onClick: () => setEditing(t) },
              { label: "Duplicate", onClick: () => duplicate(t) },
              { label: "Delete", danger: true, onClick: () => remove(t) },
            ]}
          />
        )}
      />
      {editing && (
        <TemplateEditor
          template={editing}
          onClose={() => setEditing(null)}
          onSave={() => {
            setEditing(null);
            show("Template saved");
          }}
        />
      )}
      {toast}
    </>
  );
}
