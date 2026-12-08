"use client";

import { useMemo, useState } from "react";
import { BookOpen } from "lucide-react";
import { DataTable, Pill, PrimaryCell, RowActions } from "@/components/ui";
import { useGlobalSearch } from "@/components/layout/search-context";
import { ALL_FILTER, AcademyToolbar } from "@/app/admin/academy/_components/academy-nav";
import type { AcademyCounts, Learner } from "@/app/admin/academy/_components/types";

const FILTERS = ["Miles paid", "No miles yet"];

const matchesFilter = (l: Learner, filter: string) => {
  if (filter === "Miles paid") return l.miles > 0;
  if (filter === "No miles yet") return l.miles === 0;
  return true;
};

export function LearnersList({ learners, counts }: { learners: Learner[]; counts: AcademyCounts }) {
  const { search } = useGlobalSearch();
  const [filter, setFilter] = useState(ALL_FILTER);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return learners.filter(
      (l) => matchesFilter(l, filter) && (!q || [l.name, l.agency, l.course].some((v) => v.toLowerCase().includes(q))),
    );
  }, [learners, search, filter]);

  return (
    <>
      <AcademyToolbar
        counts={counts}
        options={FILTERS}
        value={filter}
        onChange={setFilter}
      />
      <DataTable
        rows={filtered}
        rowKey={(r) => r.id}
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
            viewHref={`/admin/academy/courses/${r.courseId}`}
            menuLabel={`Actions for ${r.name}`}
            items={[
              { label: "View course", icon: BookOpen, href: `/admin/academy/courses/${r.courseId}` },
            ]}
          />
        )}
      />
    </>
  );
}
