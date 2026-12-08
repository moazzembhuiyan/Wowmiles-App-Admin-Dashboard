"use client";

import { PageSkeleton } from "@/components/layout/page-skeleton";
import { useGetSupplierTicketsQuery } from "@/redux/api/vendor/supportApi";
import { LoadFailed } from "../../_shared/LoadFailed";
import { toRequest } from "./mappers";
import { RequestList } from "./request-list";

export default function SupportContainer() {
  const { data, isLoading, isError, error, refetch } = useGetSupplierTicketsQuery();
  if (isLoading) return <PageSkeleton />;
  if (isError || !data) return <LoadFailed error={error} onRetry={refetch} />;
  return <RequestList requests={data.data.map(toRequest)} />;
}
