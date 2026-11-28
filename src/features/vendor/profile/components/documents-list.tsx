"use client";

import { Download, FileUp, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { useGlobalSearch } from "@/components/layout/search-context";
import {
  Button,
  ConfirmModal,
  DataTable,
  DetailsModal,
  PageBody,
  Pill,
  PrimaryCell,
  RowActions,
  useToast,
  type Column,
  type MenuItem,
  type PillTone,
} from "@/components/ui";
import {
  NO_EXPIRY,
  documents as seed,
  formatDocDate,
  type DocumentStatus,
  type VendorDocument,
} from "@/features/vendor/profile/data/documents";
import { ProfileTabs } from "./profile-tabs";
import { UploadDocumentDialog, type DocumentUpload } from "./upload-document-dialog";

const PAGE_SIZE = 6;

const STATUS_TONE: Record<DocumentStatus, PillTone> = { Valid: "success", Expiring: "warning", Pending: "info" };

const columns: Column<VendorDocument>[] = [
  { header: "Document", cell: (d) => <PrimaryCell title={d.type} sub={d.fileName} />, className: "min-w-[220px]" },
  { header: "Uploaded", cell: (d) => d.uploaded, className: "whitespace-nowrap text-ink-tertiary" },
  { header: "Expires", cell: (d) => d.expires, className: "whitespace-nowrap text-ink-tertiary" },
  { header: "Checked by", cell: (d) => d.checkedBy ?? "Awaiting review", className: "text-ink-tertiary" },
  { header: "Status", cell: (d) => <Pill tone={STATUS_TONE[d.status]}>{d.status}</Pill> },
];

type Dialog = { kind: "upload" } | { kind: "replace"; doc: VendorDocument } | null;

/** Proof of trading on file: upload, replace and remove documents. */
export function DocumentsList() {
  const { search } = useGlobalSearch();
  const { toast, show } = useToast();
  const [rows, setRows] = useState(seed);
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [viewing, setViewing] = useState<VendorDocument | null>(null);
  const [removing, setRemoving] = useState<VendorDocument | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((d) => !q || [d.type, d.fileName].some((s) => s.toLowerCase().includes(q)));
  }, [rows, search]);

  const save = ({ type, file, expires }: DocumentUpload) => {
    const base = { fileName: file.name, uploaded: formatDocDate(new Date()), checkedBy: null, status: "Pending" as const };
    if (dialog?.kind === "replace") {
      const { id } = dialog.doc;
      setRows((r) =>
        r.map((d) => (d.id === id ? { ...d, ...base, expires: expires ? formatDocDate(expires) : d.expires } : d)),
      );
      show(`${type} replaced, waiting for review`);
    } else {
      const doc: VendorDocument = { id: `${Date.now()}`, type, ...base, expires: expires ? formatDocDate(expires) : NO_EXPIRY };
      setRows((r) => [doc, ...r]);
      show(`${type} uploaded, waiting for review`);
    }
    setDialog(null);
  };

  const menuFor = (d: VendorDocument): MenuItem[] => [
    { label: "Download", icon: Download, onClick: () => show(`Downloading ${d.fileName}`) },
    { label: "Replace file", icon: FileUp, onClick: () => setDialog({ kind: "replace", doc: d }) },
    { label: "Remove", icon: Trash2, danger: true, onClick: () => setRemoving(d) },
  ];

  return (
    <PageBody>
      <PageMeta
        title="Documents"
        subtitle="Proof of trading Beverly holds on file"
        actions={
          <Button variant="primary" onClick={() => setDialog({ kind: "upload" })}>
            <Plus size={16} />
            <span className="hidden sm:inline">Upload document</span>
          </Button>
        }
      />
      <ProfileTabs active="Documents" />
      <DataTable
        columns={columns}
        rows={filtered}
        rowKey={(d) => d.id}
        empty={search ? "No matching documents" : "No documents on file"}
        noun="documents"
        paging={{ page, onChange: setPage, pageSize: PAGE_SIZE }}
        actions={(d) => <RowActions onView={() => setViewing(d)} viewLabel={`View ${d.type}`} items={menuFor(d)} />}
      />
      {dialog && (
        <UploadDocumentDialog
          replacing={dialog.kind === "replace" ? dialog.doc : null}
          onClose={() => setDialog(null)}
          onSubmit={save}
        />
      )}
      <DetailsModal
        open={viewing !== null}
        title={viewing?.type ?? ""}
        onClose={() => setViewing(null)}
        rows={
          viewing
            ? [
                { label: "File", value: viewing.fileName },
                { label: "Uploaded", value: viewing.uploaded },
                { label: "Expires", value: viewing.expires },
                { label: "Checked by", value: viewing.checkedBy ?? "Awaiting review" },
                { label: "Status", value: viewing.status },
              ]
            : []
        }
      />
      <ConfirmModal
        open={removing !== null}
        title={`Remove ${removing?.type ?? "document"}?`}
        body="Beverly will no longer hold this proof on file. Your listing can be paused if a required document is missing."
        confirmLabel="Remove document"
        danger
        onConfirm={() => {
          if (removing) {
            setRows((r) => r.filter((d) => d.id !== removing.id));
            show(`${removing.type} removed`);
          }
          setRemoving(null);
        }}
        onCancel={() => setRemoving(null)}
      />
      {toast}
    </PageBody>
  );
}
