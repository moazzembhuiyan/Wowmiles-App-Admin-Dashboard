"use client";

import { Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import ErrorState from "@/components/shared/ErrorState";
import { LinkButton, PageBody, ServerPager } from "@/components/ui";
import { Can } from "@/hooks/can";
import { pageInfo, type PageParams } from "@/lib/paging";
import { useGetCampaignsQuery } from "@/redux/api/campaignsApi";
import { CampaignList } from "./campaign-list";
import { toCampaign, toTabCounts } from "./mappers";
import { CAMPAIGN_TABS, MULTIPLIER, type CampaignTab } from "./types";

type Props = { paging: PageParams; explicitTab?: CampaignTab; type?: string };

/**
 * An explicit `?tab=` always wins. Otherwise the list opens on the first tab (in order) that has campaigns,
 * read from the per-tab counts of the first answer.
 */
export function CampaignsContainer({ paging, explicitTab, type }: Props) {
  const [autoTab, setAutoTab] = useState<CampaignTab | null>(null);
  const tab = explicitTab ?? autoTab ?? CAMPAIGN_TABS[0];
  const { currentData, isError, error, refetch } = useGetCampaignsQuery({
    ...paging,
    tab,
    multiplier: type ? MULTIPLIER[type] : undefined,
  });
  const counts = useMemo(() => (currentData ? toTabCounts(currentData.meta) : null), [currentData]);
  const campaigns = useMemo(() => (currentData ? currentData.data.map(toCampaign) : []), [currentData]);

  // Pick the default tab once, from the first counts (adjusting state during render, no effect needed).
  if (!explicitTab && autoTab === null && counts) {
    setAutoTab(counts[tab] > 0 ? tab : (CAMPAIGN_TABS.find((t) => counts[t] > 0) ?? tab));
  }
  const settling = !explicitTab && autoTab === null;

  return (
    <>
      <PageMeta
        title="Campaigns"
        subtitle="Suppliers publish their own — you monitor and step in when one is unfunded"
        actions={
          <Can permission="campaigns.write">
            <LinkButton href="/admin/campaigns/new">
              <Plus size={17} />
              New campaign
            </LinkButton>
          </Can>
        }
      />
      {isError ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : !currentData || !counts || settling ? (
        <PageSkeleton />
      ) : (
        <PageBody>
          <CampaignList campaigns={campaigns} counts={counts} tab={tab} type={type} />
          <ServerPager info={pageInfo(currentData.meta, paging, currentData.data.length)} noun="campaigns" />
        </PageBody>
      )}
    </>
  );
}
