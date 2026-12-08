"use client";

import { usePathname, useRouter } from "next/navigation";
import { FilterMenu, PillTabs } from "@/components/ui";

type FilterConfig = { heading: string; options: string[]; value: string; onChange: (v: string) => void };

const ROLE_COUNT = 4;

/** People / Roles route tabs, optionally with the Filter menu on the right. */
export function TeamTabs({ peopleCount, filter }: { peopleCount: number; filter?: FilterConfig }) {
  const pathname = usePathname();
  const router = useRouter();
  const value = pathname.startsWith("/admin/team/roles") ? "Roles" : "People";
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <PillTabs
        label="Team views"
        tabs={[
          { key: "People", label: "People", count: peopleCount },
          { key: "Roles", label: "Roles", count: ROLE_COUNT },
        ]}
        value={value}
        onChange={(key) => router.push(key === "People" ? "/admin/team" : "/admin/team/roles")}
      />
      {filter && <FilterMenu {...filter} />}
    </div>
  );
}
