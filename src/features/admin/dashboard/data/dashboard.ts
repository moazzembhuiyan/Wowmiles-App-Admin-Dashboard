export type Metric = {
  label: string;
  value: string;
  detail: string;
  tone?: "warning" | "danger";
};

export type AttentionItem = {
  title: string;
  detail: string;
  age: string;
  tone: "warning" | "error" | "neutral";
};

export const metrics: Metric[] = [
  {
    label: "Awaiting supplier",
    value: "148",
    detail: "bookings · 23 over 10 days old",
    tone: "warning",
  },
  {
    label: "Agencies to verify",
    value: "12",
    detail: "oldest waiting 3 days",
    tone: "warning",
  },
  { label: "Miles outstanding", value: "1.24M", detail: "€124,000 liability" },
  {
    label: "Commissions due",
    value: "€86,400",
    detail: "across 34 vendors · November",
  },
  { label: "Miles issued", value: "4.1M", detail: "lifetime · €410,000" },
  { label: "Miles redeemed", value: "2.86M", detail: "69% of everything issued" },
  { label: "Subscription revenue", value: "€412,900", detail: "87 paying suppliers" },
  { label: "Active campaigns", value: "3", detail: "2 double miles · 1 featured" },
];

export const attentionItems: AttentionItem[] = [
  {
    title: "Agency verification",
    detail: "Gulf Horizon Travel · IATA 23-4 5678 9",
    age: "3 days",
    tone: "warning",
  },
  {
    title: "Agency verification",
    detail: "Nordic Voyages AS · VAT NO-998 211",
    age: "2 days",
    tone: "warning",
  },
  {
    title: "Supplier not responding",
    detail: "Anantara · 14 bookings unconfirmed",
    age: "9 days",
    tone: "error",
  },
  {
    title: "Sponsor over credit limit",
    detail: "MSC Cruises · −€3,200 vs €2,000 limit",
    age: "today",
    tone: "error",
  },
  {
    title: "Refund request",
    detail: "Emirates · €1,480 eligible",
    age: "1 day",
    tone: "neutral",
  },
  {
    title: "Missing supplier invoice",
    detail: "Blue Lagoon Resorts · November statement",
    age: "4 days",
    tone: "warning",
  },
  {
    title: "Campaign ending soon",
    detail: "Autumn miles · 2,400 members reached",
    age: "5 days",
    tone: "neutral",
  },
];

export type FundHealthRow = { label: string; value: string; tone?: "negative" | "positive" };

export const fundHealth: FundHealthRow[] = [
  { label: "Commissions received", value: "€412,900" },
  { label: "Miles issued, unredeemed", value: "€124,000" },
  { label: "Sponsor balances overdue", value: "−€9,640", tone: "negative" },
  { label: "Uncommitted", value: "€279,260", tone: "positive" },
];
