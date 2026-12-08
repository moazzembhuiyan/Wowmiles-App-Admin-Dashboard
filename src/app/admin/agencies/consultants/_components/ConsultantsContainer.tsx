"use client";

import { useMemo } from "react";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { PageBody, ServerPager } from "@/components/ui";
import ErrorState from "@/components/shared/ErrorState";
import { pageInfo, PAGE_LIMIT } from "@/lib/paging";
import { useGetConsultantsQuery } from "@/redux/api/agenciesApi";
import { consultantTabs, type ConsultantBucket } from "@/app/admin/agencies/_components/consultant-types";
import { consultantList, isTierKey } from "@/app/admin/agencies/_components/mappers";
import { useDefaultTab } from "@/app/admin/agencies/_components/use-default-tab";
import { ConsultantDirectory } from "./consultant-directory";

const ORDER = consultantTabs.map((t) => t.key);
const isTab = (v: string | undefined): v is ConsultantBucket => !!v && (ORDER as readonly string[]).includes(v);

type Props = { tab?: string; tier?: string; page: number; searchTerm?: string };

export default function ConsultantsContainer({ tab: explicit, tier, page, searchTerm }: Props) {
  const tierKey = isTierKey(tier) ? tier : undefined;
  const firstTab = isTab(explicit) ? explicit : ORDER[0];
  // The first load only supplies the per-tab counts used to choose a tab when the URL names none.
  const probe = useGetConsultantsQuery({ page, limit: PAGE_LIMIT, bucket: firstTab, tier: tierKey, searchTerm }, { skip: isTab(explicit) });
  const probeCounts = useMemo(() => (probe.data ? consultantList(probe.data).counts : undefined), [probe.data]);
  const tab = useDefaultTab(isTab(explicit) ? explicit : undefined, ORDER, probeCounts);
  const ready = isTab(explicit) || !!probeCounts || probe.isError;

  const { currentData, isError, error, refetch } = useGetConsultantsQuery(
    { page, limit: PAGE_LIMIT, bucket: tab, tier: tierKey, searchTerm },
    { skip: !ready },
  );
  const list = useMemo(() => (currentData ? consultantList(currentData) : null), [currentData]);

  if (isError || probe.isError) return <ErrorState error={error ?? probe.error} onRetry={probe.isError ? probe.refetch : refetch} />;
  if (!list || !currentData) return <PageSkeleton />;

  return (
    <>
      <ConsultantDirectory initialConsultants={list.consultants} counts={list.counts} tab={tab} tier={tier} />
      <PageBody className="pt-0">
        <ServerPager info={pageInfo(currentData.meta, { page, limit: PAGE_LIMIT }, currentData.data.length)} noun="consultants" />
      </PageBody>
    </>
  );
}
