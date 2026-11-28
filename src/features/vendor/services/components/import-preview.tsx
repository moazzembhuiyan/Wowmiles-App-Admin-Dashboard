"use client";

import { useState } from "react";
import { Card, CardHeader, DetailRow, PaginationBar, Pill, paginate, type PillTone } from "@/components/ui";
import type { ImportRow, RowOutcome } from "../data/import-sheet";

const PAGE_SIZE = 6;
const OUTCOME: Record<RowOutcome, { label: string; tone: PillTone }> = {
  new: { label: "New", tone: "success" },
  update: { label: "Updates existing", tone: "info" },
  fix: { label: "Needs a fix", tone: "warning" },
};

function describe(row: ImportRow) {
  const name = row.name || "Unnamed service";
  const detail = row.issue ?? [row.type, row.destinations].join(" · ");
  return { name, sub: [row.code || "No code", detail].join(" · ") };
}

/** Lists every parsed row with what importing it would do. */
export function ImportPreview({ rows }: { rows: ImportRow[] }) {
  const [page, setPage] = useState(1);
  const paged = paginate(rows, page, PAGE_SIZE);

  return (
    <Card>
      <CardHeader title="Check before importing" subtitle="Nothing is created until you confirm" />
      {paged.items.map((row) => {
        const { name, sub } = describe(row);
        const outcome = OUTCOME[row.outcome];
        return (
          <DetailRow
            key={row.line}
            inset
            label={name}
            sub={sub}
            value={<Pill tone={outcome.tone}>{outcome.label}</Pill>}
          />
        );
      })}
      <PaginationBar
        summary={`Showing ${paged.items.length} of ${rows.length} rows`}
        page={paged.page}
        pages={paged.pages}
        onChange={setPage}
      />
    </Card>
  );
}
