"use client";

import { usePathname } from "next/navigation";
import { FilterMenu, PillTabs } from "@/components/ui";
import { certificates, courses, learners } from "@/features/admin/academy/data/academy";

/** The "no filter" option; FilterMenu treats the first option as unfiltered. */
export const ALL_FILTER = "All statuses";

const tabs = [
  { key: "/academy", label: "Courses", href: "/academy", count: courses.length },
  { key: "/academy/learners", label: "Learners", href: "/academy/learners", count: learners.length },
  { key: "/academy/certificates", label: "Certificates", href: "/academy/certificates", count: certificates.length },
];

type AcademyToolbarProps = {
  /** Filter choices, without the leading "All statuses". */
  options: string[];
  value: string;
  onChange: (value: string) => void;
};

/** Section tabs plus a filter dropdown shown above the Academy lists. */
export function AcademyToolbar({ options, value, onChange }: AcademyToolbarProps) {
  const pathname = usePathname();
  const active = tabs.find((t) => t.key !== "/academy" && pathname.startsWith(t.key))?.key ?? "/academy";

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <PillTabs label="Academy sections" tabs={tabs} value={active} />
      <FilterMenu heading="Status" options={[ALL_FILTER, ...options]} value={value} onChange={onChange} />
    </div>
  );
}
