"use client";

import { usePathname } from "next/navigation";
import { FilterMenu, PillTabs } from "@/components/ui";
import type { AcademyCounts } from "@/features/admin/academy/types";

/** The "no filter" option; FilterMenu treats the first option as unfiltered. */
export const ALL_FILTER = "All statuses";

const tabsFor = (counts: AcademyCounts) => [
  { key: "/academy", label: "Courses", href: "/academy", count: counts.courses },
  { key: "/academy/learners", label: "Learners", href: "/academy/learners", count: counts.learners },
  { key: "/academy/certificates", label: "Certificates", href: "/academy/certificates", count: counts.certificates },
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
  const active = tabs.find((t) => t.key !== "/academy" && pathname.startsWith(t.key))?.key ?? "/academy";

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <PillTabs label="Academy sections" tabs={tabs} value={active} />
      <FilterMenu heading="Status" options={[ALL_FILTER, ...options]} value={value} onChange={onChange} />
    </div>
  );
}
