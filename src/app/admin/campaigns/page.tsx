import type { Metadata } from "next";
import { Suspense } from "react";
import { readParam, readPaging, type SearchParams } from "@/lib/paging";
import { CampaignsContainer } from "./_components/campaigns-container";
import { CAMPAIGN_TABS, type CampaignTab } from "./_components/types";

export const metadata: Metadata = { title: "Campaigns" };

const isTab = (v: string | undefined): v is CampaignTab => !!v && (CAMPAIGN_TABS as readonly string[]).includes(v);

export default async function CampaignsPage({ searchParams }: { searchParams: SearchParams }) {
  const paging = await readPaging(searchParams);
  const type = await readParam(searchParams, "type");
  const tab = await readParam(searchParams, "tab");
  return (
    <Suspense>
      <CampaignsContainer paging={paging} explicitTab={isTab(tab) ? tab : undefined} type={type} />
    </Suspense>
  );
}
