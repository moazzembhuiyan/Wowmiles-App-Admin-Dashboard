import type { Metadata } from "next";
import { PageBody, ServerPager } from "@/components/ui";
import { listConsultants } from "@/features/admin/agencies/api";
import { ConsultantDirectory } from "@/features/admin/agencies/components/consultant-directory";
import { readPaging, type SearchParams } from "@/lib/paging";

export const metadata: Metadata = { title: "Consultants" };

export default async function ConsultantsPage({ searchParams }: { searchParams: SearchParams }) {
  const { consultants, page } = await listConsultants(await readPaging(searchParams));
  return (
    <>
      <ConsultantDirectory initialConsultants={consultants} />
      <PageBody className="pt-0">
        <ServerPager info={page} noun="consultants" />
      </PageBody>
    </>
  );
}
