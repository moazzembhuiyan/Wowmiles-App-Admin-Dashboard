"use server";

import { runAction } from "@/features/admin/action-kit";
import { api } from "@/lib/api";

const MESSAGES: Record<string, string> = {
  BUDGET_EXHAUSTED: "This award is over the event budget.",
  AWARD_AMOUNT_INVALID: "That amount is outside the award range for this event.",
  EVENT_NOT_FOUND: "This event no longer exists.",
  REGISTRATION_NOT_FOUND: "This registration no longer exists.",
  EVENT_NOT_PUBLISHED: "Miles can only be awarded on published or ended events.",
  EVENT_BUDGET_NOT_SET: "Set a budget on this event before awarding miles.",
};

/** The idempotency key is created once per award intent in the modal and reused on retry. */
export async function awardMiles(eventId: string, registration: string, miles: number, reason: string, idempotencyKey: string) {
  return runAction(
    () => api(`/admin/events/${eventId}/awards`, { method: "POST", body: { registration, miles, reason }, idempotencyKey }),
    [`/events/${eventId}`, "/events"],
    MESSAGES,
  );
}

export async function cancelEvent(eventId: string) {
  return runAction(() => api(`/events/${eventId}/cancel`, { method: "POST", body: {} }), ["/events"], MESSAGES);
}

export type NewEventInput = {
  name: string;
  type: string;
  venue: string;
  starts: string;
  ends: string;
  sponsor: string;
  sponsorSupplier?: string;
  miles: number;
  budgetEur: number;
};

const TYPE: Record<string, string> = { "Trade fair": "trade_fair", Workshop: "workshop", Webinar: "webinar" };

/** Saves the edited fields. `type` is only sent when the admin changed it, because several form types map to `other`. */
export async function updateEvent(id: string, input: NewEventInput & { typeChanged: boolean }) {
  return runAction(
    () =>
      api(`/events/${id}`, {
        method: "PATCH",
        body: {
          title: input.name,
          venue: input.venue,
          sponsor: input.sponsor,
          ...(input.sponsorSupplier ? { sponsorSupplier: input.sponsorSupplier } : {}),
          ...(input.typeChanged ? { type: TYPE[input.type] ?? "other" } : {}),
          startsAt: new Date(`${input.starts}T09:00:00Z`).toISOString(),
          endsAt: new Date(`${input.ends}T18:00:00Z`).toISOString(),
          milesOnAttendance: input.miles,
          budgetEurMinor: input.budgetEur * 100,
        },
      }),
    ["/events", `/events/${id}`],
    MESSAGES,
  );
}

/** Creates the event as a draft and publishes it so agents can register. */
export async function createEvent(input: NewEventInput) {
  return runAction(
    async () => {
      const { data } = await api<{ _id: string }>("/events", {
        method: "POST",
        body: {
          title: input.name,
          venue: input.venue,
          sponsor: input.sponsor,
          ...(input.sponsorSupplier ? { sponsorSupplier: input.sponsorSupplier } : {}),
          type: TYPE[input.type] ?? "other",
          startsAt: new Date(`${input.starts}T09:00:00Z`).toISOString(),
          endsAt: new Date(`${input.ends}T18:00:00Z`).toISOString(),
          milesOnAttendance: input.miles,
          awardMinMiles: 100,
          awardMaxMiles: 1000,
          awardStepMiles: 100,
          budgetEurMinor: input.budgetEur * 100,
        },
      });
      await api(`/events/${data._id}/publish`, { method: "POST", body: {} });
      return data._id;
    },
    ["/events"],
    MESSAGES,
  );
}
