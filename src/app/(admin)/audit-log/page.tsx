import type { Metadata } from "next";
import { PageBody, ServerPager } from "@/components/ui";
import { listAudit } from "@/features/admin/audit/api";
import { AuditLogView } from "@/features/admin/audit/components/audit-log-view";
import { listTeam } from "@/features/admin/team/api";
import { readParam, readPaging, type SearchParams } from "@/lib/paging";

export const metadata: Metadata = { title: "Audit log" };

export default async function AuditLogPage({ searchParams }: { searchParams: SearchParams }) {
  const group = await readParam(searchParams, "group");
  const actor = await readParam(searchParams, "actor");
  const [{ entries, totals, page }, team] = await Promise.all([
    listAudit(await readPaging(searchParams), group, actor && /^[0-9a-f]{24}$/i.test(actor) ? actor : undefined),
    listTeam().catch(() => []),
  ]);
  return (
    <>
      <AuditLogView
        auditEntries={entries}
        auditTotals={totals}
        group={group}
        actor={actor}
        people={team.map((m) => ({ id: m.id, name: team.filter((x) => x.name === m.name).length > 1 ? `${m.name} (${m.email})` : m.name }))}
      />
      <PageBody className="pt-0">
        <ServerPager info={page} noun="entries" />
      </PageBody>
    </>
  );
}
