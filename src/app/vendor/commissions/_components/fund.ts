/** Sample data: the loyalty fund is not on the API yet. */
export type FundRow = { label: string; sub: string; value: string };

export const fundStats = [
  { label: "Invoiced to date", value: "€28,400", sub: "Across 11 statements" },
  { label: "Funds paid", value: "€25,190", sub: "€3,210 still outstanding" },
  { label: "Committed", value: "€21,640", sub: "Backing miles agents still hold" },
  { label: "Uncommitted", value: "€3,550", sub: "Free of obligations" },
];

export const fundBalance: FundRow[] = [
  { label: "Funds paid in", sub: "11 statements settled", value: "€25,190" },
  { label: "Miles still held by agents", sub: "216,400 miles at €0.10", value: "−€21,640" },
  { label: "Redemptions in progress", sub: "7 waiting on a provider", value: "−€1,180" },
  { label: "Uncommitted balance", sub: "Free of any outstanding obligation", value: "€3,550" },
];

export const fundSpend: FundRow[] = [
  { label: "Redeemed and fulfilled", sub: "84 redemptions", value: "€9,420" },
  { label: "Awaiting fulfilment", sub: "7 redemptions", value: "€1,180" },
];

export const fundRefunds: FundRow[] = [
  { label: "Eligible to request", sub: "Uncommitted only", value: "€3,550" },
  { label: "Review period", sub: "From your contract", value: "12 months" },
  { label: "Last request", sub: "Approved 14 Mar 2026", value: "€1,200" },
];

export const COMMITTED_AMOUNT = "€21,640";
export const UNCOMMITTED_BALANCE = 3550;
export const BALANCE_DATE = "11 Nov 2026";

export const REFUND_REASONS = [
  { value: "", label: "Select a reason" },
  { value: "ending", label: "Ending the partnership" },
  { value: "surplus", label: "Funded more than needed" },
  { value: "budget", label: "Budget reallocation" },
  { value: "other", label: "Something else" },
];
