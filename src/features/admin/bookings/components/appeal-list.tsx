"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { useGlobalSearch } from "@/components/layout/search-context";
import { Card, PageBody, Pill, PillTabs } from "@/components/ui";
import { eur, type Appeal } from "@/features/admin/bookings/types";

export function AppealList({ appeals, total, reversalsToProcess }: { appeals: Appeal[]; total: number; reversalsToProcess: number }) {
  const tabs = [
    { key: "reservations", label: "Reservations", href: "/bookings" },
    { key: "appeals", label: "Appeals", count: total },
    { key: "reversals", label: "Reversals", count: reversalsToProcess, href: "/bookings/reversals" },
  ];
  const { search } = useGlobalSearch();
  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return appeals.filter((a) => !q || `${a.ref} ${a.agency} ${a.supplier}`.toLowerCase().includes(q));
  }, [appeals, search]);

  return (
    <PageBody className="gap-5">
      <PillTabs label="Reservation views" tabs={tabs} value="appeals" />
      <Card>
        {rows.map((a) => (
          <Link
            key={a.id}
            href={`/bookings/appeals/${a.id}`}
            className="flex items-center gap-4 border-b border-hairline px-5 py-3.5 last:border-0 hover:bg-surface-alt"
          >
            <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
              <p className="truncate text-[16px] font-medium leading-6 text-ink">Appeal — {a.ref}</p>
              <p className="truncate text-[14px] leading-5 text-ink-tertiary">
                {a.agency} vs {a.supplier} · {eur(a.agentValue)} · {a.miles} miles
              </p>
            </div>
            <Pill tone={a.waitingDays >= 5 ? "error" : "warning"}>{a.waitingDays} days</Pill>
            <ChevronRight size={18} className="shrink-0 text-ink-tertiary" />
          </Link>
        ))}
        {rows.length === 0 && (
          <p className="px-5 py-12 text-center text-[14px] font-semibold text-ink-tertiary">No appeals match</p>
        )}
      </Card>
    </PageBody>
  );
}
