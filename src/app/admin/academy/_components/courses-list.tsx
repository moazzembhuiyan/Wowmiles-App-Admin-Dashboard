"use client";

import { useMemo, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Archive, Copy, Pencil, Trash2, Users } from "lucide-react";
import { ConfirmModal, DataTable, Pill, PrimaryCell, RowActions, useToast, type PillTone } from "@/components/ui";
import { useGlobalSearch } from "@/components/layout/search-context";
import { ALL_FILTER, AcademyToolbar } from "@/app/admin/academy/_components/academy-nav";
import { useAcademyActions } from "./actions";
import type { AcademyCounts, Course, CourseStatus } from "@/app/admin/academy/_components/types";

const STATUSES: CourseStatus[] = ["Published", "Draft", "Archived"];
const statusTone: Record<CourseStatus, PillTone> = { Published: "success", Draft: "neutral", Archived: "neutral" };

export function CoursesList({ rows, counts }: { rows: Course[]; counts: AcademyCounts }) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const { search } = useGlobalSearch();
  const pathname = usePathname();
  const params = useSearchParams();
  const status = STATUSES.find((s) => s === params.get("status")) ?? ALL_FILTER;
  const [deleting, setDeleting] = useState<Course | null>(null);
  const { toast, show } = useToast();
  const { archiveCourse, deleteCourse, duplicateCourse } = useAcademyActions();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter(
      (r) =>
        (!q || [r.title, r.partner, r.category].some((v) => v.toLowerCase().includes(q))),
    );
  }, [rows, search]);

  const act = (call: () => Promise<{ ok: true } | { ok: false; error: string }>, done: string) =>
    startTransition(async () => {
      const res = await call();
      show(res.ok ? done : res.error);
    });

  const duplicate = (source: Course) => act(() => duplicateCourse(source.id, `${source.title} (copy)`), "Course duplicated as a draft");
  const archive = (id: string) => act(() => archiveCourse(id), "Course archived");
  const remove = (course: Course) => {
    setDeleting(null);
    act(() => deleteCourse(course.id), "Course deleted");
  };

  return (
    <>
      <AcademyToolbar
        counts={counts}
        options={STATUSES}
        value={status}
        onChange={(v) => {
          const next = new URLSearchParams(params.toString());
          next.delete("page");
          if (v === ALL_FILTER) next.delete("status");
          else next.set("status", v);
          const qs = next.toString();
          router.push(qs ? `${pathname}?${qs}` : pathname);
        }}
      />
      <DataTable
        rows={filtered}
        rowKey={(r) => r.id}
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
            viewHref={`/admin/academy/courses/${r.id}`}
            menuLabel={`Actions for ${r.title}`}
            items={[
              { label: "Edit course", icon: Pencil, href: `/admin/academy/courses/${r.id}` },
              { label: "Learner progress", icon: Users, href: "/admin/academy/learners" },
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
