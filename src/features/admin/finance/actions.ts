"use server";

import { api } from "@/lib/api";
import { runAction } from "@/features/admin/action-kit";

/** Sets a category's default commission rate. `earnPer1000Eur` is miles per EUR 1,000 booked. */
export async function setCategoryRate(categoryId: string, earnPer1000Eur: number, reason: string) {
  return runAction(
    () => api(`/admin/category-rates/${categoryId}`, { method: "PUT", body: { earnPer1000Eur, reason } }),
    ["/finance/commissions", "/settings/categories"],
    {
      ADMIN_PERMISSION_DENIED: "Only administrators can change commission rates.",
      RATE_ABOVE_CAP: "That rate is above the 10% cap. Enter 10% or less.",
    },
  );
}
