"use client";

import { useMemo, useState } from "react";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { RouteNotFound } from "@/components/layout/route-states";
import ErrorState from "@/components/shared/ErrorState";
import {
  useGetAdminPartnerQuery,
  useGetPartnerDocumentsQuery,
  useGetPartnerTermsQuery,
  useGetSupplierCampaignsQuery,
} from "@/redux/api/vendorsApi";
import { toRateVersion, toVendor, toVendorCampaign, toVendorDoc } from "../../_components/mappers";
import type { Vendor } from "../../_components/types";
import { VendorDetail } from "./vendor-detail";
import { VendorReview } from "./vendor-review";

const isMissing = (error: unknown) =>
  !!error && typeof error === "object" && "status" in error && (error.status === 404 || error.status === 400);

export default function VendorContainer({ id }: { id: string }) {
  const { data, isLoading, error, refetch } = useGetAdminPartnerQuery(id);
  const vendor = useMemo(() => (data ? toVendor({ ...data.data, id }) : null), [data, id]);
  // The screen is chosen once, so approving or rejecting keeps the review screen and its banner.
  const [reviewing, setReviewing] = useState<boolean | null>(null);
  if (vendor && reviewing === null) setReviewing(vendor.status === "Under review");

  if (isLoading) return <PageSkeleton />;
  if (isMissing(error)) return <RouteNotFound homeHref="/admin/vendors" homeLabel="Back to vendors" />;
  if (error || !vendor) return <ErrorState error={error} onRetry={refetch} />;

  // Vendors still awaiting verification open the review screen.
  if (reviewing ?? vendor.status === "Under review") return <ReviewContainer vendor={vendor} />;
  return <DetailContainer vendor={vendor} />;
}

function ReviewContainer({ vendor }: { vendor: Vendor }) {
  const { data, isLoading, isError, error, refetch } = useGetPartnerDocumentsQuery(vendor.id);
  const docs = useMemo(() => (data?.data ?? []).map(toVendorDoc), [data]);
  if (isLoading) return <PageSkeleton />;
  if (isError) return <ErrorState error={error} onRetry={refetch} />;
  return <VendorReview key={vendor.id} vendor={vendor} docs={docs} />;
}

/** Rate history and campaigns: a list is empty when the role cannot read it. */
function DetailContainer({ vendor }: { vendor: Vendor }) {
  const terms = useGetPartnerTermsQuery(vendor.id);
  const campaigns = useGetSupplierCampaignsQuery(vendor.supplierId ?? "", { skip: !vendor.supplierId });
  const versions = useMemo(() => (terms.isError ? [] : (terms.data?.data ?? []).map(toRateVersion)), [terms.data, terms.isError]);
  const sponsored = useMemo(
    () => (campaigns.isError || !vendor.supplierId ? [] : (campaigns.data?.data ?? []).map(toVendorCampaign)),
    [campaigns.data, campaigns.isError, vendor.supplierId],
  );
  if (terms.isLoading || campaigns.isLoading) return <PageSkeleton />;
  return <VendorDetail key={vendor.id} vendor={vendor} versions={versions} campaigns={sponsored} />;
}
