import type { Metadata } from "next";
import { Suspense } from "react";
import { readPaging, readParam, type SearchParams } from "@/lib/paging";
import AuditLogContainer from "./_components/AuditLogContainer";

export const metadata: Metadata = { title: "Audit log" };

export default async function AuditLogPage({ searchParams }: { searchParams: SearchParams }) {
  const [paging, group, actor] = await Promise.all([
    readPaging(searchParams),
    readParam(searchParams, "group"),
    readParam(searchParams, "actor"),
  ]);
  return (
    <Suspense>
      <AuditLogContainer paging={paging} group={group} actor={actor} />
    </Suspense>
  );
}
