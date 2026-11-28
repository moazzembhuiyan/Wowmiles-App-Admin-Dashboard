import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { Can } from "@/features/auth/can";
import { PageMeta } from "@/components/layout/page-meta";
import { LinkButton, PageBody } from "@/components/ui";
import { CampaignList } from "@/features/admin/campaigns/components/campaign-list";

export const metadata: Metadata = { title: "Campaigns" };

export default function CampaignsPage() {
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
        <CampaignList />
      </PageBody>
    </>
  );
}
