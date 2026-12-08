"use client";

import {
  useInviteProviderMutation,
  usePutProviderAgreementMutation,
  useSetProviderPausedMutation,
  useUpdateProviderProfileMutation,
} from "@/redux/api/experiencesApi";
import { providerError } from "./mappers";

export type ActionResult = { ok: true } | { ok: false; error: string };

export type NewProvider = {
  name: string;
  email: string;
  countryCode: string;
  phone: string;
  country: string;
  website: string;
  commissionPct: number;
};

async function run(call: () => Promise<unknown>, messages?: Record<string, string>): Promise<ActionResult> {
  try {
    await call();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: providerError(e, messages) };
  }
}

const day = (d: Date) => d.toISOString().slice(0, 10);

/** The provider writes, returning `{ ok, error }` like the old server actions. */
export function useProviderActions() {
  const [setPaused] = useSetProviderPausedMutation();
  const [invite] = useInviteProviderMutation();
  const [updateProfile] = useUpdateProviderProfileMutation();
  const [putAgreement] = usePutProviderAgreementMutation();

  return {
    setProviderPaused: (id: string, paused: boolean) => run(() => setPaused({ id, paused }).unwrap()),
    /** Invites the provider account, fills the company profile, then records the commission agreement. */
    createProvider: (p: NewProvider) =>
      run(
        async () => {
          const invited = await invite({ name: p.name, email: p.email, countryCode: p.countryCode, phone: p.phone }).unwrap();
          const id = invited.data.id ?? invited.data._id;
          if (!id) return;
          await updateProfile({
            id,
            body: {
              legalName: p.name,
              tradingName: p.name,
              country: p.country,
              contactEmail: p.email,
              ...(p.website ? { website: p.website } : {}),
            },
          }).unwrap();
          const start = new Date();
          const renew = new Date(start);
          renew.setFullYear(renew.getFullYear() + 1);
          await putAgreement({
            id,
            body: {
              commissionPct: p.commissionPct,
              settlementBase: "settle_rate",
              paymentTermsDays: 30,
              startsAt: day(start),
              renewsAt: day(renew),
              cancellationMatrix: [],
            },
          }).unwrap();
        },
        { HTTP_409: "An account with this email already exists." },
      ),
  };
}
