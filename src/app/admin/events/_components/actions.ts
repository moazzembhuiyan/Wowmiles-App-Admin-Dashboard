"use client";

import {
  useAwardEventMilesMutation,
  useCancelEventMutation,
  useCreateEventMutation,
  usePublishEventMutation,
  useUpdateEventMutation,
} from "@/redux/api/eventsApi";
import { parseApiError } from "@/utils/customMessage";

export type ActionResult<T = undefined> = ({ ok: true } & (T extends undefined ? object : { data: T })) | { ok: false; error: string };

const MESSAGES: Record<string, string> = {
  BUDGET_EXHAUSTED: "This award is over the event budget.",
  AWARD_AMOUNT_INVALID: "That amount is outside the award range for this event.",
  EVENT_NOT_FOUND: "This event no longer exists.",
  REGISTRATION_NOT_FOUND: "This registration no longer exists.",
  EVENT_NOT_PUBLISHED: "Miles can only be awarded on published or ended events.",
  EVENT_BUDGET_NOT_SET: "Set a budget on this event before awarding miles.",
  ADMIN_READ_ONLY: "Your role has read-only access.",
  ADMIN_PERMISSION_DENIED: "Your role cannot do this.",
  HTTP_404: "This item no longer exists.",
  HTTP_409: "This was changed by someone else. Refresh and try again.",
};

async function run<T = undefined>(call: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    const data = await call();
    return { ok: true, data } as ActionResult<T>;
  } catch (e) {
    const { code, message } = parseApiError(e);
    return { ok: false, error: MESSAGES[code] ?? message } as ActionResult<T>;
  }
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

const common = (input: NewEventInput) => ({
  title: input.name,
  venue: input.venue,
  sponsor: input.sponsor,
  ...(input.sponsorSupplier ? { sponsorSupplier: input.sponsorSupplier } : {}),
  startsAt: new Date(`${input.starts}T09:00:00Z`).toISOString(),
  endsAt: new Date(`${input.ends}T18:00:00Z`).toISOString(),
  milesOnAttendance: input.miles,
  budgetEurMinor: input.budgetEur * 100,
});

/** The event writes, as `{ ok, data | error }` results. RTK Query refetches the event lists afterwards. */
export function useEventActions() {
  const [award] = useAwardEventMilesMutation();
  const [cancel] = useCancelEventMutation();
  const [create] = useCreateEventMutation();
  const [publish] = usePublishEventMutation();
  const [update] = useUpdateEventMutation();

  return {
    /** The idempotency key is created once per award intent in the modal and reused on retry. */
    awardMiles: (eventId: string, registration: string, miles: number, reason: string, idempotencyKey: string) =>
      run(async () => {
        await award({ eventId, registration, miles, reason, idempotencyKey }).unwrap();
      }),
    cancelEvent: (eventId: string) =>
      run(async () => {
        await cancel(eventId).unwrap();
      }),
    /** Saves the edited fields. `type` is only sent when the admin changed it, because several form types map to `other`. */
    updateEvent: (id: string, input: NewEventInput & { typeChanged: boolean }) =>
      run(async () => {
        await update({ id, body: { ...common(input), ...(input.typeChanged ? { type: TYPE[input.type] ?? "other" } : {}) } }).unwrap();
      }),
    /** Creates the event as a draft and publishes it so agents can register. */
    createEvent: (input: NewEventInput) =>
      run(async () => {
        const { data } = await create({
          ...common(input),
          type: TYPE[input.type] ?? "other",
          awardMinMiles: 100,
          awardMaxMiles: 1000,
          awardStepMiles: 100,
        }).unwrap();
        await publish(data._id).unwrap();
        return data._id;
      }),
  };
}
