"use server";

import { runAction } from "@/features/admin/action-kit";
import { api, newIdempotencyKey } from "@/lib/api";

const MESSAGES: Record<string, string> = {
  RATE_OVERRIDE_PENDING: "A scheduled rate change already exists. Cancel it first.",
  INVALID_DOCUMENT_STATE: "This document was already checked.",
};
const PATHS = ["/vendors"];

export const setVendorStatus = async (id: string, status: "active" | "hidden") =>
  runAction(() => api(`/admin/partners/${id}`, { method: "PATCH", body: { status } }), PATHS, MESSAGES);

export const checkVendorDocument = async (partnerId: string, docId: string, status: "checked" | "rejected", note?: string) =>
  runAction(
    () => api(`/admin/partners/${partnerId}/documents/${docId}/check`, { method: "POST", body: { status, ...(note ? { note } : {}) } }),
    PATHS,
    MESSAGES,
  );

/** Changes the commission rate through a dated rate version (administrator only). */
export const changeVendorRate = async (id: string, ratePct: number, reason: string) =>
  runAction(
    () =>
      api(`/admin/partners/${id}/rate-override`, {
        method: "POST",
        body: { earnPer1000Eur: Math.round(ratePct * 100), effectiveFrom: new Date().toISOString().slice(0, 10), reason },
        idempotencyKey: newIdempotencyKey(),
      }),
    PATHS,
    MESSAGES,
  );

export type NewVendor = {
  supplier: string;
  name: string;
  serviceType: string;
  categoryId: string;
  bookingUrl: string;
  ratePct: number;
};

export const createVendor = async (v: NewVendor) =>
  runAction(
    async () => {
      const r = await api<{ id?: string; _id?: string }>("/admin/partners", {
        method: "POST",
        body: {
          supplier: v.supplier,
          name: v.name,
          serviceType: v.serviceType,
          categories: [v.categoryId],
          earnPer1000Eur: Math.round(v.ratePct * 100),
          ...(v.bookingUrl ? { bookingUrl: v.bookingUrl } : {}),
          status: "active",
        },
      });
      return r.data.id ?? r.data._id ?? "";
    },
    PATHS,
    { ...MESSAGES, HTTP_404: "No supplier account found with that ID.", HTTP_409: "This supplier already has a vendor profile." },
  );
