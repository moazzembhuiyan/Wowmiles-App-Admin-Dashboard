import { api } from "@/lib/api";
import type { CommissionCategory } from "./data/finance";

type ApiCategoryRates = {
  milesPerEur: number;
  defaultRatePct: number;
  categories: {
    id: string;
    name: string;
    isActive: boolean;
    defaultEarnPer1000Eur: number | null;
    defaultRatePct: number | null;
    partnersUsing: number;
    partners: number;
  }[];
};

const pct = (n: number) => `${Number(n.toFixed(2))}%`;

/** Category default commission rates. A category without its own rate shows the programme default. */
export async function listCommissions(): Promise<CommissionCategory[]> {
  const { data } = await api<ApiCategoryRates>("/admin/category-rates");
  return data.categories
    .filter((c) => c.isActive)
    .map((c) => ({
      id: c.id,
      category: c.name,
      rate: pct(c.defaultRatePct ?? data.defaultRatePct),
      vendors: c.partners,
      ownRate: c.defaultRatePct !== null,
      ytd: "n/a",
      overrides: 0,
    }));
}

/** Programme-wide miles liability for the finance summary. */
export async function getFinanceSummary(): Promise<{ outstandingMiles: number; outstandingEurMinor: number }> {
  const { data } = await api<{ miles: { outstanding: number; outstandingEurMinor: number } }>("/admin/overview");
  return { outstandingMiles: data.miles.outstanding, outstandingEurMinor: data.miles.outstandingEurMinor };
}
