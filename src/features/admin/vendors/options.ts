import { api } from "@/lib/api";

export type PartnerOption = { id: string; name: string; supplierId?: string };

/** Active partners (suppliers) for sponsor and partner pickers. */
export async function listPartnerOptions(): Promise<PartnerOption[]> {
  const { data } = await api<{ id?: string; _id?: string; name: string; supplier?: string }[]>("/admin/partners", {
    query: { status: "active", limit: 100, sort: "name" },
  });
  return data.map((p) => ({ id: p.id ?? p._id ?? "", name: p.name, supplierId: p.supplier })).filter((p) => p.id && p.name);
}
