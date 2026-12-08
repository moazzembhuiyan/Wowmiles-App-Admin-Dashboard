"use client";

import { useMemo } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import ErrorState from "@/components/shared/ErrorState";
import { useGetSupplierCategoriesQuery } from "@/redux/api/vendorsApi";
import { toCategories } from "../../_components/mappers";
import { VendorForm } from "./vendor-form";

export default function NewVendorContainer() {
  const { data, isLoading, isError, error, refetch } = useGetSupplierCategoriesQuery();
  const categories = useMemo(() => toCategories(data?.data), [data]);

  return (
    <>
      <PageMeta title="Add vendor" subtitle="Catalogue entry and the commercial terms behind it" />
      {isLoading ? <PageSkeleton /> : isError ? <ErrorState error={error} onRetry={refetch} /> : <VendorForm categories={categories} />}
    </>
  );
}
