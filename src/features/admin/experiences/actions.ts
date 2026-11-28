"use server";

import { runAction } from "@/features/admin/action-kit";
import { api } from "@/lib/api";

const PATHS = ["/experiences"];

export const setProviderPaused = async (id: string, paused: boolean) =>
  runAction(
    () =>
      api(`/users/${id}`, {
        method: "PATCH",
        body: paused ? { status: "blocked", reason: "Paused from the admin dashboard" } : { status: "active" },
      }),
    PATHS,
  );

export type NewProvider = {
  name: string;
  email: string;
  countryCode: string;
  phone: string;
  country: string;
  website: string;
  commissionPct: number;
};

const day = (d: Date) => d.toISOString().slice(0, 10);

/** Invites the provider account, fills the company profile, then records the commission agreement. */
export const createProvider = async (p: NewProvider) =>
  runAction(
    async () => {
      const invited = await api<{ id?: string; _id?: string }>("/users/providers/invite", {
        method: "POST",
        body: { name: p.name, email: p.email, countryCode: p.countryCode, phone: p.phone },
      });
      const id = invited.data.id ?? invited.data._id;
      if (!id) return;
      await api(`/admin/providers/${id}/profile`, {
        method: "PATCH",
        body: {
          legalName: p.name,
          tradingName: p.name,
          country: p.country,
          contactEmail: p.email,
          ...(p.website ? { website: p.website } : {}),
        },
      });
      const start = new Date();
      const renew = new Date(start);
      renew.setFullYear(renew.getFullYear() + 1);
      await api(`/admin/providers/${id}/agreement`, {
        method: "PUT",
        body: {
          commissionPct: p.commissionPct,
          settlementBase: "settle_rate",
          paymentTermsDays: 30,
          startsAt: day(start),
          renewsAt: day(renew),
          cancellationMatrix: [],
        },
      });
    },
    PATHS,
    { HTTP_409: "An account with this email already exists." },
  );
