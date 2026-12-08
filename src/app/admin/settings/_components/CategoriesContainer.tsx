"use client";

import { useMemo } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import ErrorState from "@/components/shared/ErrorState";
import { useGetCategoryRatesQuery } from "@/redux/api/financeApi";
import { toProgramConfig, useGetActiveProgramConfigQuery } from "@/redux/api/settingsApi";
import { toCommissions } from "../../finance/_components/mappers";
import { CategoriesSettings } from "./categories-settings";

export default function CategoriesContainer() {
  const config = useGetActiveProgramConfigQuery();
  const rates = useGetCategoryRatesQuery();
  const doc = config.data?.data[0];
  const booking = useMemo(() => (doc ? toProgramConfig(doc).booking : null), [doc]);
  const categories = useMemo(() => (rates.data ? toCommissions(rates.data.data) : null), [rates.data]);

  if (booking && categories) return <CategoriesSettings booking={booking} categories={categories} />;

  const loading = config.isLoading || rates.isLoading;
  const failed = config.isError ? config : rates.isError ? rates : null;
  return (
    <>
      <PageMeta title="Settings" subtitle="Supplier categories and the rules bookings are checked against" />
      {loading ? (
        <PageSkeleton />
      ) : (
        <ErrorState
          error={failed?.error ?? { data: { message: "No active programme configuration." } }}
          onRetry={() => {
            config.refetch();
            rates.refetch();
          }}
        />
      )}
    </>
  );
}
