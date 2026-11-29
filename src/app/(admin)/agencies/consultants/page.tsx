import type { Metadata } from "next";
import { PageBody, ServerPager } from "@/components/ui";
import { listConsultants } from "@/features/admin/agencies/api";
import { consultantTabs, type ConsultantBucket } from "@/features/admin/agencies/consultant-types";
import { ConsultantDirectory } from "@/features/admin/agencies/components/consultant-directory";
import { loadWithDefaultTab, readParam, readPaging, type SearchParams } from "@/lib/paging";

export const metadata: Metadata = { title: "Consultants" };

const ORDER = consultantTabs.map((t) => t.key);
const isTab = (v: string | undefined): v is ConsultantBucket => !!v && (ORDER as readonly string[]).includes(v);

export default async function ConsultantsPage({ searchParams }: { searchParams: SearchParams }) {
  const paging = await readPaging(searchParams);
  const tier = await readParam(searchParams, "tier");
  const { tab, result } = await loadWithDefaultTab(
    await readParam(searchParams, "tab"),
    ORDER,
    isTab,
    (t) => listConsultants(paging, t, tier),
    (r) => r.counts,
  );
  return (
    <>
      <ConsultantDirectory initialConsultants={result.consultants} counts={result.counts} tab={tab} tier={tier} />
      <PageBody className="pt-0">
        <ServerPager info={result.page} noun="consultants" />
      </PageBody>
    </>
  );
}
