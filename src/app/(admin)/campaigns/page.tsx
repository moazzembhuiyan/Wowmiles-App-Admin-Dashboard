import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { Can } from "@/features/auth/can";
import { PageMeta } from "@/components/layout/page-meta";
import { LinkButton, PageBody, ServerPager } from "@/components/ui";
import { loadWithDefaultTab, readParam, readPaging, type SearchParams } from "@/lib/paging";
import { listCampaigns } from "@/features/admin/campaigns/api";
import { CAMPAIGN_TABS, type CampaignTab } from "@/features/admin/campaigns/types";
import { CampaignList } from "@/features/admin/campaigns/components/campaign-list";

export const metadata: Metadata = { title: "Campaigns" };

const isTab = (v: string | undefined): v is CampaignTab => !!v && (CAMPAIGN_TABS as readonly string[]).includes(v);

export default async function CampaignsPage({ searchParams }: { searchParams: SearchParams }) {
  const paging = await readPaging(searchParams);
  const type = await readParam(searchParams, "type");
  const { tab, result } = await loadWithDefaultTab(
    await readParam(searchParams, "tab"),
    CAMPAIGN_TABS,
    isTab,
    (t) => listCampaigns(paging, t, type),
    (r) => r.counts,
  );
  const { campaigns, counts, page } = result;
  return (
    <>
      <PageMeta
        title="Campaigns"
        subtitle="Suppliers publish their own — you monitor and step in when one is unfunded"
        actions={
          <Can permission="campaigns.write">
            <LinkButton href="/campaigns/new">
            <Plus size={17} />
            New campaign
          </LinkButton>
          </Can>
        }
      />
      <PageBody>
        <CampaignList campaigns={campaigns} counts={counts} tab={tab} type={type} />
        <ServerPager info={page} noun="campaigns" />
      </PageBody>
    </>
  );
}
