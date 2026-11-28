"use client";

import { useMemo, useState } from "react";
import { Archive, Copy, Pencil, Trash2, Users } from "lucide-react";
import { ConfirmModal, DataTable, Pill, PrimaryCell, RowActions, useToast, type PillTone } from "@/components/ui";
import { useGlobalSearch } from "@/components/layout/search-context";
import { ALL_FILTER, AcademyToolbar } from "@/features/admin/academy/components/academy-nav";
import { courses as seed, type Course, type CourseStatus } from "@/features/admin/academy/data/academy";

const PAGE_SIZE = 6;
const STATUSES: CourseStatus[] = ["Published", "Draft", "Archived"];
const statusTone: Record<CourseStatus, PillTone> = { Published: "success", Draft: "neutral", Archived: "neutral" };

export function CoursesList() {
  const { search } = useGlobalSearch();
  const [rows, setRows] = useState<Course[]>(seed);
  const [status, setStatus] = useState(ALL_FILTER);
  const [page, setPage] = useState(1);
  const [deleting, setDeleting] = useState<Course | null>(null);
  const { toast, show } = useToast();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter(
      (r) =>
        (status === ALL_FILTER || r.status === status) &&
        (!q || [r.title, r.partner, r.category].some((v) => v.toLowerCase().includes(q))),
    );
  }, [rows, search, status]);

  const duplicate = (source: Course) => {
    setRows((prev) => {
      const i = prev.findIndex((p) => p.id === source.id);
      const copy: Course = {
        ...source,
        id: `${source.id}-copy-${Date.now()}`,
        title: `${source.title} (copy)`,
        status: "Draft",
        completions: null,
      };
      return [...prev.slice(0, i + 1), copy, ...prev.slice(i + 1)];
    });
    show("Course duplicated as a draft");
  };

  const archive = (id: string) => {
    setRows((prev) => prev.map((p) => (p.id === id ? { ...p, status: "Archived" } : p)));
    show("Course archived");
  };

  const remove = (course: Course) => {
    setRows((prev) => prev.filter((p) => p.id !== course.id));
    setDeleting(null);
    show("Course deleted");
  };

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
        noun="courses"
        empty="No courses match your search"
        columns={[
          { header: "Course", width: "32%", cell: (r) => <PrimaryCell title={r.title} sub={r.partner} /> },
          { header: "Lessons", cell: (r) => <span className="text-ink-tertiary">{r.lessons} lessons</span> },
          {
            header: "Completions",
            cell: (r) => <span className="text-ink-tertiary">{r.completions === null ? "Not published" : `${r.completions} agents`}</span>,
          },
          { header: "Miles", cell: (r) => <span className="text-ink-tertiary">{r.miles}</span> },
          { header: "Status", cell: (r) => <Pill tone={statusTone[r.status]}>{r.status}</Pill> },
        ]}
        actions={(r) => (
          <RowActions
            viewHref={`/academy/courses/${r.id}`}
            menuLabel={`Actions for ${r.title}`}
            items={[
              { label: "Edit course", icon: Pencil, href: `/academy/courses/${r.id}` },
              { label: "Learner progress", icon: Users, href: "/academy/learners" },
              { label: "Duplicate", icon: Copy, onClick: () => duplicate(r) },
              ...(r.status !== "Archived" ? [{ label: "Archive course", icon: Archive, onClick: () => archive(r.id) }] : []),
              { label: "Delete course", icon: Trash2, danger: true, onClick: () => setDeleting(r) },
            ]}
          />
        )}
      />
      {deleting && (
        <ConfirmModal
          title="Delete this course?"
          body={`${deleting.title} and its quiz will be removed. Miles already paid stay in the ledger. Archive it instead to keep the history.`}
          confirmLabel="Delete course"
          cancelLabel="Keep course"
          danger
          onConfirm={() => remove(deleting)}
          onCancel={() => setDeleting(null)}
        />
      )}
      {toast}
    </>
  );
}
