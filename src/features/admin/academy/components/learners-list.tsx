"use client";

import { useMemo, useState } from "react";
import { BookOpen, Send } from "lucide-react";
import { DataTable, Pill, PrimaryCell, RowActions, useToast } from "@/components/ui";
import { useGlobalSearch } from "@/components/layout/search-context";
import { ALL_FILTER, AcademyToolbar } from "@/features/admin/academy/components/academy-nav";
import { learners, type Learner } from "@/features/admin/academy/data/academy";

const PAGE_SIZE = 6;
const FILTERS = ["Miles paid", "No miles yet", "Quiz failed"];

const matchesFilter = (l: Learner, filter: string) => {
  if (filter === "Miles paid") return l.miles > 0;
  if (filter === "No miles yet") return l.miles === 0;
  if (filter === "Quiz failed") return l.tone === "error";
  return true;
};

export function LearnersList() {
  const { search } = useGlobalSearch();
  const [filter, setFilter] = useState(ALL_FILTER);
  const [page, setPage] = useState(1);
  const { toast, show } = useToast();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return learners.filter(
      (l) => matchesFilter(l, filter) && (!q || [l.name, l.agency, l.course].some((v) => v.toLowerCase().includes(q))),
    );
  }, [search, filter]);

  return (
    <>
      <AcademyToolbar
        options={FILTERS}
        value={filter}
        onChange={(v) => {
          setFilter(v);
          setPage(1);
        }}
      />
      <DataTable
        rows={filtered}
        rowKey={(r) => r.id}
        paging={{ page, onChange: setPage, pageSize: PAGE_SIZE }}
        noun="learners"
        empty="No learners match your search"
        columns={[
          { header: "Agent", width: "28%", cell: (r) => <PrimaryCell title={r.name} sub={r.agency} /> },
          { header: "Course", cell: (r) => <span className="text-ink-tertiary">{r.course}</span> },
          { header: "Progress", cell: (r) => <span className="text-ink-tertiary">{r.progress}</span> },
          { header: "Quiz", cell: (r) => <span className="text-ink-tertiary">{r.quiz}</span> },
          { header: "Miles paid", cell: (r) => <Pill tone={r.tone}>{r.miles}</Pill> },
        ]}
        actions={(r) => (
          <RowActions
            viewHref={`/academy/courses/${r.courseId}`}
            menuLabel={`Actions for ${r.name}`}
            items={[
              { label: "View course", icon: BookOpen, href: `/academy/courses/${r.courseId}` },
              { label: "Send reminder", icon: Send, onClick: () => show(`Reminder sent to ${r.name}`) },
            ]}
          />
        )}
      />
      {toast}
    </>
  );
}
