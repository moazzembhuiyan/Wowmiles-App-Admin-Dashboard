"use client";

import { useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { Plus } from "lucide-react";
import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import ErrorState from "@/components/shared/ErrorState";
import { LinkButton, PageBody, ServerPager } from "@/components/ui";
import { Can } from "@/hooks/can";
import { pageInfo } from "@/lib/paging";
import { useGetAdminPartnersQuery } from "@/redux/api/vendorsApi";
import { STATUS_QUERY, toSummary, toVendor } from "./mappers";
import { pagingFrom } from "./read-paging";
import { VENDOR_FILTERS } from "./types";
import { VendorList } from "./vendor-list";

export default function VendorsContainer() {
  const params = useSearchParams();
  const raw = params.get("tab");
  const tab = VENDOR_FILTERS.find((f) => f === raw) ?? "All";
  const paging = pagingFrom(params);
  const { data, isLoading, isError, error, refetch } = useGetAdminPartnersQuery({
    ...paging,
    status: tab === "All" ? undefined : STATUS_QUERY[tab],
  });

  const mapped = useMemo(() => {
    if (!data) return null;
    return { vendors: data.data.map(toVendor), summary: toSummary(data.meta), page: pageInfo(data.meta, paging, data.data.length) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  const meta = (
    <PageMeta
      title="Vendors"
      subtitle={mapped ? `${mapped.summary.active} active · commission rates and verification` : "Commission rates and verification"}
      actions={
        <Can permission="vendors.write">
          <LinkButton href="/admin/vendors/new">
            <Plus size={16} />
            <span className="hidden sm:inline">Add vendor</span>
          </LinkButton>
        </Can>
      }
    />
  );

  if (isLoading)
    return (
      <>
        {meta}
        <PageSkeleton />
      </>
    );
  if (isError || !mapped)
    return (
      <>
        {meta}
        <ErrorState error={error} onRetry={refetch} />
      </>
    );

  return (
    <>
      {meta}
      <VendorList vendors={mapped.vendors} summary={mapped.summary} tab={tab} total={mapped.page.total} />
      <PageBody className="pt-0">
        <ServerPager info={mapped.page} noun="vendors" />
      </PageBody>
    </>
  );
}
