export type VendorStatus = "Paid" | "Invoiced" | "Overdue" | "Free year" | "Under review" | "Suspended";

export type Vendor = {
  id: string;
  name: string;
  type: string;
  category: string;
  rate: number; // percent
  fee: number; // EUR
  owed: number; // EUR
  status: VendorStatus;
};

export const vendors: Vendor[] = [
  { id: "emirates", name: "Emirates", type: "Airline", category: "Airlines", rate: 0.5, fee: 8000, owed: 12400, status: "Paid" },
  { id: "hilton", name: "Hilton Hotels & Resorts", type: "Hotel chain", category: "Hotel chain", rate: 0.5, fee: 6000, owed: 9180, status: "Invoiced" },
  { id: "msc", name: "MSC Cruises", type: "Cruise line", category: "Cruises", rate: 0.5, fee: 8000, owed: 6920, status: "Overdue" },
  { id: "anantara", name: "Anantara Hotels", type: "Luxury resorts", category: "Hotel chain", rate: 0.5, fee: 6000, owed: 4350, status: "Invoiced" },
  { id: "ciaopass", name: "CiaoPass", type: "City pass", category: "CiaoPass city pass", rate: 1.5, fee: 4000, owed: 2110, status: "Paid" },
  { id: "sixt", name: "Sixt Rent a Car", type: "Car rental", category: "Car rental", rate: 1, fee: 3000, owed: 1480, status: "Free year" },
  { id: "desert-rose-tours", name: "Desert Rose Tours", type: "Tour operator", category: "Experiences", rate: 2, fee: 1200, owed: 0, status: "Under review" },
  { id: "qatar-airways", name: "Qatar Airways", type: "Airline", category: "Airlines", rate: 0.5, fee: 8000, owed: 7640, status: "Paid" },
  { id: "marriott", name: "Marriott Bonvoy", type: "Hotel chain", category: "Hotel chain", rate: 0.5, fee: 6000, owed: 5200, status: "Invoiced" },
  { id: "avis", name: "Avis Budget", type: "Car rental", category: "Car rental", rate: 1, fee: 3000, owed: 920, status: "Paid" },
  { id: "costa", name: "Costa Cruises", type: "Cruise line", category: "Cruises", rate: 0.5, fee: 8000, owed: 3310, status: "Suspended" },
  { id: "viator", name: "Viator", type: "Activities", category: "Experiences", rate: 2, fee: 1200, owed: 1750, status: "Paid" },
];

/** Active vendors across the whole directory (the seed list below is a sample). */
export const TOTAL_VENDORS = 34;

export const VENDOR_FILTERS = ["All", "Paid", "Invoiced", "Overdue", "Free year", "Under review", "Suspended"] as const;

export const vendorStats = [
  { label: "Active vendors", value: "34", sub: "across 21 categories" },
  { label: "Subscriptions due", value: "€48,600", sub: "11 renew this quarter" },
  { label: "Commissions this month", value: "€86,400", sub: "from approved claims" },
  { label: "Average rate", value: "1.2%", sub: "weighted by turnover" },
];

export const eur = (n: number) => `€${n.toLocaleString("en-US")}`;
export const pct = (n: number) => `${n}%`;

export const CATEGORIES = ["Airlines", "Hotel chain", "Cruises", "Car rental", "Experiences", "CiaoPass city pass"];
export const COUNTRIES = ["United Arab Emirates", "Oman", "Qatar", "Italy", "Germany", "United Kingdom"];
export const INVOICING = ["Monthly in arrears", "Quarterly in arrears", "Annually in advance"];

/** Default rate and fee per category (what the form pre-fills). */
export const CATEGORY_DEFAULTS: Record<string, { rate: string; fee: string }> = {
  Airlines: { rate: "0.5%", fee: "€8,000" },
  "Hotel chain": { rate: "0.5%", fee: "€6,000" },
  Cruises: { rate: "0.5%", fee: "€8,000" },
  "Car rental": { rate: "1%", fee: "€3,000" },
  Experiences: { rate: "2%", fee: "€1,200" },
  "CiaoPass city pass": { rate: "1.5%", fee: "€4,000" },
};

export const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const getVendor = (id: string) => vendors.find((v) => v.id === id);

export const vendorDetail = {
  turnover: "€2.48M",
  funded: "124,000",
  invoices: [
    { id: "INV-2026-0402", note: "Paid 29 Oct", amount: "€12,400" },
    { id: "INV-2026-0376", note: "Paid 30 Sep", amount: "€9,850" },
    { id: "INV-2026-0351", note: "Paid 31 Aug", amount: "€7,120" },
  ],
  campaigns: [
    { name: "WTM London 2026", state: "Live", note: "€780 of €2,000 used" },
    { name: "Cabin briefing webinar", state: "Scheduled", note: "€0 of €1,000" },
  ],
};

export const reviewDocs = [
  { name: "Trade licence", note: "PDF · uploaded 28 Oct · expires 14 Mar 2028", ok: true },
  { name: "VAT registration", note: "PDF · uploaded 28 Oct", ok: true },
  { name: "Bank confirmation letter", note: "Expired 1 Sep 2026 — ask for a current one", ok: false },
];
