"use client";

import { usePathname } from "next/navigation";
import { FilterMenu, PillTabs } from "@/components/ui";
import type { AcademyCounts } from "@/app/admin/academy/_components/types";

/** The "no filter" option; FilterMenu treats the first option as unfiltered. */
export const ALL_FILTER = "All statuses";

const tabsFor = (counts: AcademyCounts) => [
  { key: "/admin/academy", label: "Courses", href: "/admin/academy", count: counts.courses },
  { key: "/admin/academy/learners", label: "Learners", href: "/admin/academy/learners", count: counts.learners },
  { key: "/admin/academy/certificates", label: "Certificates", href: "/admin/academy/certificates", count: counts.certificates },
];

type AcademyToolbarProps = {
  /** Filter choices, without the leading "All statuses". */
  options: string[];
  value: string;
  counts: AcademyCounts;
  onChange: (value: string) => void;
};

/** Section tabs plus a filter dropdown shown above the Academy lists. */
export function AcademyToolbar({ options, value, counts, onChange }: AcademyToolbarProps) {
  const pathname = usePathname();
  const tabs = tabsFor(counts);
  const active = tabs.find((t) => t.key !== "/admin/academy" && pathname.startsWith(t.key))?.key ?? "/admin/academy";

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <PillTabs label="Academy sections" tabs={tabs} value={active} />
      <FilterMenu heading="Status" options={[ALL_FILTER, ...options]} value={value} onChange={onChange} />
    </div>
  );
}
