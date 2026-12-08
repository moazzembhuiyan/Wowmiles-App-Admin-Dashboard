"use client";

import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { useGetSupplierDashboardQuery } from "@/redux/api/vendor/dashboardApi";
import { useGetMyPartnerQuery } from "@/redux/api/vendor/partnerApi";
import { LoadFailed } from "../_shared/LoadFailed";
import { toDashboard, toPartnerHeader } from "./mappers";
import { VendorDashboard } from "./vendor-dashboard";

export default function VendorDashboardContainer() {
  const dashboard = useGetSupplierDashboardQuery();
  const partner = useGetMyPartnerQuery();

  if (dashboard.isLoading || partner.isLoading) return <PageSkeleton />;
  if (!dashboard.data) return <LoadFailed error={dashboard.error} onRetry={dashboard.refetch} />;

  const header = toPartnerHeader(partner.data?.data);
  return (
    <>
      <PageMeta title={header.title} subtitle={header.subtitle} />
      <VendorDashboard data={toDashboard(dashboard.data.data)} />
    </>
  );
}
