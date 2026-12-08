"use client";

import { PageSkeleton } from "@/components/layout/page-skeleton";
import { useGetMyDocumentsQuery } from "@/redux/api/vendor/partnerApi";
import { LoadFailed } from "../../_shared/LoadFailed";
import { DocumentsList } from "./documents-list";
import { toDocument } from "./mappers";

export default function DocumentsContainer() {
  const { data, isLoading, isError, error, refetch } = useGetMyDocumentsQuery();
  if (isLoading) return <PageSkeleton />;
  if (isError || !data) return <LoadFailed error={error} onRetry={refetch} />;
  return <DocumentsList documents={data.data.map(toDocument)} />;
}
