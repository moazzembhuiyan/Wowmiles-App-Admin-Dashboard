import { Callout, Card, CardHeader, DetailRow } from "@/components/ui";
import { monthSummary as m } from "../data/availability";

/** Side column of the availability page: this month's numbers and the blocking caveat. */
export function MonthSummary() {
  return (
    <>
      <Card>
        <CardHeader title="This month" />
        <div className="pb-1.5">
          <DetailRow inset label="Places taken" sub={`Across ${m.departures} departures`} value={`${m.placesTaken} of ${m.placesTotal}`} />
          <DetailRow inset label="Requests declined" sub="Inside the notice window" value={m.declined} />
          <DetailRow inset label="Next departure" sub={`${m.nextDeparture.guests} guests confirmed`} value={m.nextDeparture.date} />
        </div>
      </Card>
      <Callout tone="warning" title="Blocking does not cancel bookings">
        Requests you have already confirmed for a blocked date stay confirmed. Cancel them individually if you need to.
      </Callout>
    </>
  );
}
