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
      vendors: c.partnersUsing,
      ytd: "n/a",
      overrides: 0,
    }));
}
