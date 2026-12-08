"use client";

import { useMemo } from "react";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { PageBody, ServerPager } from "@/components/ui";
import ErrorState from "@/components/shared/ErrorState";
import { pageInfo, PAGE_LIMIT } from "@/lib/paging";
import { useGetAgenciesQuery } from "@/redux/api/agenciesApi";
import { AgencyDirectory } from "./agency-directory";
import { agencyTabs, ROUTE_FILTERS, type AgencyBucket } from "./agency-types";
import { agencyList, KYC_TAB } from "./mappers";
import { useDefaultTab } from "./use-default-tab";

const ORDER = agencyTabs.map((t) => t.key);
const isTab = (v: string | undefined): v is AgencyBucket => !!v && (ORDER as readonly string[]).includes(v);

type Props = { tab?: string; route?: string; page: number; searchTerm?: string };

export default function AgenciesContainer({ tab: explicit, route, page, searchTerm }: Props) {
  const method = route && route in ROUTE_FILTERS ? route : undefined;
  const firstTab = isTab(explicit) ? explicit : ORDER[0];
  // The first load only supplies the per-tab counts used to choose a tab when the URL names none.
  const probe = useGetAgenciesQuery(
    { page, limit: PAGE_LIMIT, tab: KYC_TAB[firstTab], method, searchTerm },
    { skip: isTab(explicit) },
  );
  const probeCounts = useMemo(() => (probe.data ? agencyList(probe.data).counts : undefined), [probe.data]);
  const tab = useDefaultTab(isTab(explicit) ? explicit : undefined, ORDER, probeCounts);
  const ready = isTab(explicit) || !!probeCounts || probe.isError;

  const { currentData, isError, error, refetch } = useGetAgenciesQuery(
    { page, limit: PAGE_LIMIT, tab: KYC_TAB[tab], method, searchTerm },
    { skip: !ready },
  );
  const list = useMemo(() => (currentData ? agencyList(currentData) : null), [currentData]);

  if (isError || probe.isError) return <ErrorState error={error ?? probe.error} onRetry={probe.isError ? probe.refetch : refetch} />;
  if (!list || !currentData) return <PageSkeleton />;

  return (
    <>
      <AgencyDirectory initialAgencies={list.agencies} counts={list.counts} total={list.total} tab={tab} route={route} />
      <PageBody className="pt-0">
        <ServerPager info={pageInfo(currentData.meta, { page, limit: PAGE_LIMIT }, currentData.data.length)} noun="applications" />
      </PageBody>
    </>
  );
}
