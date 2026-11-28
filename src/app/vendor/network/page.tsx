import type { Metadata } from "next";
import { PageMeta } from "@/components/layout/page-meta";
import { PageBody } from "@/components/ui";
import { ServerPager } from "@/components/ui";
import { readPaging, type SearchParams } from "@/lib/paging";
import { listAgencies } from "@/features/vendor/network/api";
import { NetworkList } from "@/features/vendor/network/components/network-list";

export const metadata: Metadata = { title: "Network" };

export default async function NetworkPage({ searchParams }: { searchParams: SearchParams }) {
  const { rows, page } = await listAgencies(await readPaging(searchParams));
  return (
    <>
      <PageMeta title="Network" subtitle="The agencies selling you, and the ones who never have" />
      <PageBody>
        <NetworkList key={page.page} agencies={rows} />
        <ServerPager info={page} noun="agencies" />
      </PageBody>
    </>
  );
}
