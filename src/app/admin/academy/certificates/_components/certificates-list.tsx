"use client";

import { useMemo, useState } from "react";
import { BookOpen, Users } from "lucide-react";
import { DataTable, Pill, PrimaryCell, RowActions, type PillTone } from "@/components/ui";
import { useGlobalSearch } from "@/components/layout/search-context";
import { ALL_FILTER, AcademyToolbar } from "@/app/admin/academy/_components/academy-nav";
import type { AcademyCounts, Certificate, CertStatus } from "@/app/admin/academy/_components/types";

const STATUSES: CertStatus[] = ["Active", "Manual", "Draft"];
const statusTone: Record<CertStatus, PillTone> = { Active: "success", Manual: "neutral", Draft: "neutral" };

export function CertificatesList({ certificates, counts }: { certificates: Certificate[]; counts: AcademyCounts }) {
  const { search } = useGlobalSearch();
  const [status, setStatus] = useState(ALL_FILTER);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return certificates.filter(
      (c) =>
        (status === ALL_FILTER || c.status === status) &&
        (!q || [c.name, c.course, c.badge].some((v) => v.toLowerCase().includes(q))),
    );
  }, [certificates, search, status]);

  return (
    <>
      <AcademyToolbar
        counts={counts}
        options={STATUSES}
        value={status}
        onChange={setStatus}
      />
      <DataTable
        rows={filtered}
        rowKey={(r) => r.id}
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
            viewHref={r.courseId ? `/admin/academy/courses/${r.courseId}` : undefined}
            menuLabel={`Actions for ${r.name}`}
            items={[
              ...(r.courseId ? [{ label: "View course", icon: BookOpen, href: `/admin/academy/courses/${r.courseId}` }] : []),
              { label: "View holders", icon: Users, href: "/admin/academy/learners" },
            ]}
          />
        )}
      />
    </>
  );
}
