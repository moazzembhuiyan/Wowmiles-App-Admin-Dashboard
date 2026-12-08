"use client";

import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { useGetMyPartnerQuery } from "@/redux/api/vendor/partnerApi";
import { LoadFailed } from "../../_shared/LoadFailed";
import { CompanyForm } from "./company-form";
import { toCompany } from "./mappers";

export default function CompanyContainer() {
  const { data, isLoading, isError, error, refetch } = useGetMyPartnerQuery();
  if (isLoading) return <PageSkeleton />;
  if (isError || !data) return <LoadFailed error={error} onRetry={refetch} />;
  const company = toCompany(data.data);
  return (
    <>
      <PageMeta title="Company profile" subtitle={`What agents see about ${company.tradingName} in the directory`} />
      <CompanyForm initial={company} />
    </>
  );
}
