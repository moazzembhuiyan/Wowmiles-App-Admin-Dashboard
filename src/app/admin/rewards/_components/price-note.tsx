import { Callout } from "@/components/ui";

/** Pricing guidance shown beside the catalogue and the new-reward form. */
export function PriceNote() {
  return (
    <Callout tone="brand" title="Price at €0.10 a mile">
      A reward that costs Beverly €40 is priced at 400 miles. Pricing below cost spends the fund
      faster than commissions refill it.
    </Callout>
  );
}
