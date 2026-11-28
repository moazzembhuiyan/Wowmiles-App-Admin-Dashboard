import { Callout } from "@/components/ui";

/** Side column of the availability page: the blocking caveat. */
export function MonthSummary() {
  return (
    <>
      <Callout tone="info" title="One calendar for all your listings">
        Your weekly schedule, notice period and blocked dates apply to every listing. Agents only see dates you can accept.
      </Callout>
      <Callout tone="warning" title="Blocking does not cancel bookings">
        Requests you have already confirmed for a blocked date stay confirmed. Cancel them individually if you need to.
      </Callout>
    </>
  );
}
