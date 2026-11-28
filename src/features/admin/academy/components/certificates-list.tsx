"use client";

import { useMemo, useState } from "react";
import { BookOpen, Pencil, Users } from "lucide-react";
import { DataTable, Pill, PrimaryCell, RowActions, useToast, type PillTone } from "@/components/ui";
import { useGlobalSearch } from "@/components/layout/search-context";
import { ALL_FILTER, AcademyToolbar } from "@/features/admin/academy/components/academy-nav";
import { certificates, type CertStatus } from "@/features/admin/academy/data/academy";

const PAGE_SIZE = 6;
const STATUSES: CertStatus[] = ["Active", "Manual", "Draft"];
const statusTone: Record<CertStatus, PillTone> = { Active: "success", Manual: "neutral", Draft: "neutral" };

export function CertificatesList() {
  const { search } = useGlobalSearch();
  const [status, setStatus] = useState(ALL_FILTER);
  const [page, setPage] = useState(1);
  const { toast, show } = useToast();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return certificates.filter(
      (c) =>
        (status === ALL_FILTER || c.status === status) &&
        (!q || [c.name, c.course, c.badge].some((v) => v.toLowerCase().includes(q))),
    );
  }, [search, status]);

  return (
    <>
      <AcademyToolbar
        options={STATUSES}
        value={status}
        onChange={(v) => {
          setStatus(v);
          setPage(1);
        }}
      />
      <DataTable
        rows={filtered}
        rowKey={(r) => r.id}
        paging={{ page, onChange: setPage, pageSize: PAGE_SIZE }}
        noun="certificates"
        empty="No certificates match your search"
        columns={[
          { header: "Certificate", width: "30%", cell: (r) => <PrimaryCell title={r.name} sub={r.expiry} /> },
          { header: "Course", cell: (r) => <span className="text-ink-tertiary">{r.course}</span> },
          { header: "Issued", cell: (r) => <span className="text-ink-tertiary">{r.issued}</span> },
          { header: "Badge", cell: (r) => <span className="text-ink-tertiary">{r.badge}</span> },
          { header: "Status", cell: (r) => <Pill tone={statusTone[r.status]}>{r.status}</Pill> },
        ]}
        actions={(r) => (
          <RowActions
            viewHref={r.courseId ? `/academy/courses/${r.courseId}` : undefined}
            menuLabel={`Actions for ${r.name}`}
            items={[
              ...(r.courseId ? [{ label: "View course", icon: BookOpen, href: `/academy/courses/${r.courseId}` }] : []),
              { label: "View holders", icon: Users, href: "/academy/learners" },
              { label: "Edit certificate", icon: Pencil, onClick: () => show("Certificate editor is not part of this prototype") },
            ]}
          />
        )}
      />
      {toast}
    </>
  );
}
