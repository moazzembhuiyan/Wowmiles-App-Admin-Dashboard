import type { CategoryRates } from "@/redux/api/financeApi";
import { parseApiError } from "@/utils/customMessage";
import type { CommissionCategory } from "../_data/finance";

const pct = (n: number) => `${Number(n.toFixed(2))}%`;

/** Category default commission rates. A category without its own rate shows the programme default. */
export function toCommissions(data: CategoryRates): CommissionCategory[] {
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

const RATE_MESSAGES: Record<string, string> = {
  ADMIN_PERMISSION_DENIED: "Only administrators can change commission rates.",
  RATE_ABOVE_CAP: "That rate is above the 10% cap. Enter 10% or less.",
  ADMIN_READ_ONLY: "Your role has read-only access.",
  HTTP_404: "This item no longer exists.",
  HTTP_409: "This was changed by someone else. Refresh and try again.",
};

/** Readable message for a failed `PUT /admin/category-rates/:id`. */
export function rateError(err: unknown): string {
  const { code, message } = parseApiError(err);
  return RATE_MESSAGES[code] ?? message;
}

/** Rate entered as a percentage ("1.5%") to miles per EUR 1,000 booked. */
export const earnPer1000Eur = (rate: string) => Math.round(parseFloat(rate) * 100);
