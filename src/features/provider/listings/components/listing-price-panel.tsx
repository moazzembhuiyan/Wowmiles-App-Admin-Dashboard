import { Card, CardHeader, Callout, DetailRow } from "@/components/ui";
import { euro, formatMiles, type Listing } from "../data/listings";

/** Read-only price and settlement terms; Beverly owns the miles price. */
export function ListingPricePanel({ listing }: { listing: Listing }) {
  const pending = listing.miles === 0;
  return (
    <>
      <Card>
        <CardHeader title="Price and settlement" />
        <div className="pb-1.5">
          <DetailRow inset label="Agent pays" sub="Set by Beverly" value={pending ? "Pending" : `${formatMiles(listing.miles)} miles`} />
          <DetailRow inset label="You settle at" sub="Your agreement" value={euro(listing.settleEuro)} />
          <DetailRow inset label="Confirmation" sub={listing.confirmationWindow} value={listing.confirmation} />
          {listing.proposedMiles ? <DetailRow inset label="You suggested" sub="Not shown to agents" value={`${formatMiles(listing.proposedMiles)} miles`} /> : null}
        </div>
      </Card>
      <Callout tone="info" title="You do not set the miles price">
        Beverly prices listings in miles so the catalogue stays consistent. Ask them if your rate changes.
      </Callout>
    </>
  );
}
