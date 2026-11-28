import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { Can } from "@/features/auth/can";
import { PageMeta } from "@/components/layout/page-meta";
import { LinkButton, PageBody, ServerPager } from "@/components/ui";
import { readPaging, type SearchParams } from "@/lib/paging";
import { listCampaigns } from "@/features/admin/campaigns/api";
import { CampaignList } from "@/features/admin/campaigns/components/campaign-list";

export const metadata: Metadata = { title: "Campaigns" };

export default async function CampaignsPage({ searchParams }: { searchParams: SearchParams }) {
  const { campaigns, page } = await listCampaigns(await readPaging(searchParams));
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
        <CampaignList campaigns={campaigns} />
        <ServerPager info={page} noun="campaigns" />
      </PageBody>
    </>
  );
}
