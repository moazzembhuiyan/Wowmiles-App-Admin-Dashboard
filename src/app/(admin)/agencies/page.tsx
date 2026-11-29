import type { Metadata } from "next";
import { PageBody, ServerPager } from "@/components/ui";
import { listAgencies } from "@/features/admin/agencies/api";
import { agencyTabs, type AgencyBucket } from "@/features/admin/agencies/agency-types";
import { AgencyDirectory } from "@/features/admin/agencies/components/agency-directory";
import { loadWithDefaultTab, readParam, readPaging, type SearchParams } from "@/lib/paging";

export const metadata: Metadata = { title: "Agencies" };

const ORDER = agencyTabs.map((t) => t.key);
const isTab = (v: string | undefined): v is AgencyBucket => !!v && (ORDER as readonly string[]).includes(v);

export default async function AgenciesPage({ searchParams }: { searchParams: SearchParams }) {
  const paging = await readPaging(searchParams);
  const route = await readParam(searchParams, "route");
  const { tab, result } = await loadWithDefaultTab(
    await readParam(searchParams, "tab"),
    ORDER,
    isTab,
    (t) => listAgencies(paging, t, route),
    (r) => r.counts,
  );
  const { agencies, counts, total, page } = result;
  return (
    <>
      <AgencyDirectory initialAgencies={agencies} counts={counts} total={total} tab={tab} route={route} />
      <PageBody className="pt-0">
        <ServerPager info={page} noun="applications" />
      </PageBody>
    </>
  );
}
