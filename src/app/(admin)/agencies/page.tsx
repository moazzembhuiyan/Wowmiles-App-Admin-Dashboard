import type { Metadata } from "next";
import { PageBody, ServerPager } from "@/components/ui";
import { listAgencies } from "@/features/admin/agencies/api";
import { AgencyDirectory } from "@/features/admin/agencies/components/agency-directory";
import { readPaging, type SearchParams } from "@/lib/paging";

export const metadata: Metadata = { title: "Agencies" };

export default async function AgenciesPage({ searchParams }: { searchParams: SearchParams }) {
  const { agencies, counts, total, page } = await listAgencies(await readPaging(searchParams));
  return (
    <>
      <AgencyDirectory initialAgencies={agencies} counts={counts} total={total} />
      <PageBody className="pt-0">
        <ServerPager info={page} noun="applications" />
      </PageBody>
    </>
  );
}
