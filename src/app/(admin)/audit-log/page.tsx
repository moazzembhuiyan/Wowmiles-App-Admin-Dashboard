import { PageBody, ServerPager } from "@/components/ui";
import { listAudit } from "@/features/admin/audit/api";
import { AuditLogView } from "@/features/admin/audit/components/audit-log-view";
import { readPaging, type SearchParams } from "@/lib/paging";

export default async function AuditLogPage({ searchParams }: { searchParams: SearchParams }) {
  const { entries, totals, page } = await listAudit(await readPaging(searchParams));
  return (
    <>
      <AuditLogView auditEntries={entries} auditTotals={totals} />
      <PageBody className="pt-0">
        <ServerPager info={page} noun="entries" />
      </PageBody>
    </>
  );
}
