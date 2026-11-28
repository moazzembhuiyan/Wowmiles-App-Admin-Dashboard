"use client";

import { CheckCircle2, TriangleAlert } from "lucide-react";
import { Writable } from "@/features/auth/can";
import { Card, CardHeader } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { VendorDoc } from "@/features/admin/vendors/types";

type Props = {
  docs: VendorDoc[];
  busy: boolean;
  onCheck: (doc: VendorDoc) => void;
  onAsk: (doc: VendorDoc) => void;
};

/** Checklist of the documents a supplier submitted, flagging any that are invalid. */
export function ReviewDocuments({ docs, busy, onCheck, onAsk }: Props) {
  return (
    <Card>
      <CardHeader title="Documents" subtitle="Every document must be valid before this vendor can go live" />
      <ul className="pb-1.5">
        {docs.length === 0 && <li className="px-5 py-3 text-[14px] text-ink-tertiary">No documents uploaded yet.</li>}
        {docs.map((d) => (
          <li key={d.id} className="flex items-center gap-3 border-t border-hairline px-5 py-3 first:border-t-0">
            <span
              className={cn(
                "flex size-9 shrink-0 items-center justify-center rounded-[10px]",
                d.ok ? "bg-success-subtle text-success-ink" : "bg-warning-subtle text-warning",
              )}
            >
              {d.ok ? <CheckCircle2 size={18} /> : <TriangleAlert size={18} />}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[16px] font-medium leading-6 text-ink">{d.name}</p>
              <p className="text-[14px] leading-5 text-ink-tertiary">{d.note}</p>
            </div>
            <a href={d.url} target="_blank" rel="noreferrer" className="text-[14px] font-medium text-info hover:underline">
              View
            </a>
            <Writable>
              {d.status !== "checked" && (
                <button type="button" disabled={busy} onClick={() => onCheck(d)} className="text-[14px] font-medium text-brand hover:underline disabled:opacity-50">
                  Mark checked
                </button>
              )}
              {d.status !== "rejected" && (
                <button type="button" disabled={busy} onClick={() => onAsk(d)} className="text-[14px] font-medium text-error-ink hover:underline disabled:opacity-50">
                  Ask for new
                </button>
              )}
            </Writable>
          </li>
        ))}
      </ul>
    </Card>
  );
}
