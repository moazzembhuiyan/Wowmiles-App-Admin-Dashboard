"use client";

import { newIdempotencyKey } from "@/redux/api/baseApi";
import {
  useCheckPartnerDocumentMutation,
  useCreatePartnerMutation,
  usePartnerRateOverrideMutation,
  useSetPartnerStatusMutation,
} from "@/redux/api/vendorsApi";
import { vendorError } from "./mappers";

export type ActionResult<T = undefined> = ({ ok: true } & (T extends undefined ? object : { data: T })) | { ok: false; error: string };

export type NewVendor = {
  supplier: string;
  name: string;
  serviceType: string;
  categoryId: string;
  bookingUrl: string;
  ratePct: number;
};

async function run<T = undefined>(call: () => Promise<T>, messages?: Record<string, string>): Promise<ActionResult<T>> {
  try {
    const data = await call();
    return { ok: true, data } as ActionResult<T>;
  } catch (e) {
    return { ok: false, error: vendorError(e, messages) };
  }
}

/** The vendor writes, returning `{ ok, error }` like the old server actions. */
export function useVendorActions() {
  const [setStatus] = useSetPartnerStatusMutation();
  const [checkDoc] = useCheckPartnerDocumentMutation();
  const [override] = usePartnerRateOverrideMutation();
  const [create] = useCreatePartnerMutation();

  return {
    setVendorStatus: (id: string, status: "active" | "hidden") =>
      run(async () => {
        await setStatus({ id, status }).unwrap();
      }),
    checkVendorDocument: (partnerId: string, docId: string, status: "checked" | "rejected", note?: string) =>
      run(async () => {
        await checkDoc({ partnerId, docId, status, note }).unwrap();
      }),
    /** Changes the commission rate through a dated rate version (administrator only). */
    changeVendorRate: (id: string, ratePct: number, reason: string) =>
      run(async () => {
        await override({
          id,
          earnPer1000Eur: Math.round(ratePct * 100),
          effectiveFrom: new Date().toISOString().slice(0, 10),
          reason,
          idempotencyKey: newIdempotencyKey(),
        }).unwrap();
      }),
    createVendor: (v: NewVendor) =>
      run<string>(
        async () => {
          const r = await create({
            supplier: v.supplier,
            name: v.name,
            serviceType: v.serviceType,
            categories: [v.categoryId],
            earnPer1000Eur: Math.round(v.ratePct * 100),
            ...(v.bookingUrl ? { bookingUrl: v.bookingUrl } : {}),
            status: "active",
          }).unwrap();
          return r.data.id ?? r.data._id ?? "";
        },
        { HTTP_404: "No supplier account found with that ID.", HTTP_409: "This supplier already has a vendor profile." },
      ),
  };
}
