import { Card, CardHeader, DetailRow } from "@/components/ui";
import { formatEuro, type ProviderRequest } from "../data/requests";

/** What the agent supplied when they redeemed their miles. */
export function AskedForCard({ request: r }: { request: ProviderRequest }) {
  return (
    <Card>
      <CardHeader title="What the agent asked for" subtitle="Supplied when they redeemed" />
      <DetailRow inset label="Preferred date" sub={r.secondChoice && `Second choice: ${r.secondChoice}`} value={r.date} />
      <DetailRow inset label="Guests" sub="Names on the booking" value={r.guests.length ? r.guests.join(", ") : `${r.guestCount} guest${r.guestCount === 1 ? "" : "s"}`} />
      <DetailRow inset label="Pick-up" sub={r.pickup} value="Address supplied" />
      <DetailRow inset label="Notes" value={r.notes ?? "None"} />
    </Card>
  );
}

/** The listing terms the provider agreed to. */
export function AgreedCard({ request: r }: { request: ProviderRequest }) {
  return (
    <Card>
      <CardHeader title="What you agreed to provide" subtitle="From your listing" />
      <DetailRow inset label="Included" value={r.included} />
      <DetailRow inset label="Not included" value={r.notIncluded} />
      <DetailRow inset label="Cancellation" sub="Stated to the agent at redemption" value={r.cancellation} />
    </Card>
  );
}

/** What the provider earns; the agent never sees the rate. */
export function SettlementCard({ request: r }: { request: ProviderRequest }) {
  return (
    <Card>
      <CardHeader title="Settlement" />
      <DetailRow inset label="Your rate" sub="Commission agreement" value={r.rate ? formatEuro(r.rate) : "Not set yet"} />
      <DetailRow inset label="Agent sees" sub="Never your rate" value={`${r.miles.toLocaleString("en")} miles`} />
    </Card>
  );
}
