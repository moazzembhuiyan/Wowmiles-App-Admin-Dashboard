"use client";

import { useMemo } from "react";
import { useGetProviderRewardsQuery } from "@/redux/api/provider/listingsApi";
import { toListing } from "./mappers";

/** Every listing the provider owns, mapped for the screens. */
export function useListings() {
  const query = useGetProviderRewardsQuery();
  const listings = useMemo(() => query.data?.data.map(toListing), [query.data]);
  return { ...query, listings };
}
