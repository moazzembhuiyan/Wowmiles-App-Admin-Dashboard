"use client";

import Link from "next/link";
import { ArrowLeft, ChevronRight } from "lucide-react";
import { PageMeta } from "@/components/layout/page-meta";
import { Callout, Card, Eyebrow, PageBody } from "@/components/ui";
import { defaultAuditNote, type AuditEntry } from "@/features/admin/audit/data/audit";

export function AuditEntryView({ entry }: { entry: AuditEntry }) {
  const details: [string, string][] = [
    ["Who", `${entry.who} · ${entry.whoRole}`],
    ["When", entry.whenLong],
    ["Record", entry.recordLong],
    ["Reason given", entry.reason],
    ["Applies from", entry.appliesFrom],
    ["Entry reference", entry.reference],
  ];
  return (
    <>
      <PageMeta title={entry.action} subtitle={`${entry.whenLong.replace(", ", " at ")} · ${entry.who}`} />
      <PageBody>
        <Link href="/audit-log" className="inline-flex w-fit items-center gap-1.5 text-[14px] font-medium text-brand hover:underline">
          <ArrowLeft size={16} /> Back to audit log
        </Link>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="flex flex-col gap-4">
            <Card className="p-5">
              <h2 className="text-[20px] font-semibold leading-7 text-ink">What changed</h2>
              <p className="text-[14px] leading-5 text-ink-tertiary">{entry.recordLong}</p>
              <div className="mt-5 grid grid-cols-1 items-center gap-3 md:grid-cols-[1fr_auto_1fr]">
                <div className="rounded-xl bg-surface-alt p-5">
                  <Eyebrow>Before</Eyebrow>
                  <p className="mt-2 text-[32px] font-semibold leading-10 tracking-[-0.5px] text-ink">{entry.before?.value}</p>
                  <p className="text-[14px] text-ink-tertiary">{entry.before?.note}</p>
                </div>
                <ChevronRight size={20} className="mx-auto hidden text-ink-tertiary md:block" />
                <div className="rounded-xl bg-success-subtle p-5">
                  <p className="text-[11px] font-bold uppercase leading-[14px] tracking-[0.99px] text-success-ink">After</p>
                  <p className="mt-2 text-[32px] font-semibold leading-10 tracking-[-0.5px] text-ink">{entry.after?.value}</p>
                  <p className="text-[14px] text-ink-tertiary">{entry.after?.note}</p>
                </div>
              </div>
            </Card>
            <Card>
              <h2 className="px-5 pb-2 pt-5 text-[20px] font-semibold leading-7 text-ink">Details</h2>
              <dl>
                {details.map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between gap-4 border-t border-hairline px-5 py-3 text-[14px]">
                    <dt className="text-ink-tertiary">{k}</dt>
                    <dd className="text-right font-medium text-ink">{v}</dd>
                  </div>
                ))}
              </dl>
            </Card>
          </div>
          <div className="flex flex-col gap-4">
            <Callout title={defaultAuditNote.title}>{defaultAuditNote.body}</Callout>
            {entry.note && <Callout title={entry.note.title}>{entry.note.body}</Callout>}
          </div>
        </div>
      </PageBody>
    </>
  );
}
