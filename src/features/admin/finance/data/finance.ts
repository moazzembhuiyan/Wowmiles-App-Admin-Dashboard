export const financeTabs = [
  { label: "Commissions" as const, href: "/finance/commissions" },
  { label: "Subscriptions" as const, href: "/finance/subscriptions" },
  { label: "Invoices" as const, href: "/finance" },
];

/* ---------- Invoices ---------- */
export type InvoiceStatus = "Overdue" | "Sent" | "Paid";
export type Invoice = { id: string; vendor: string; kind: string; ref: string; amount: string; due: string; status: InvoiceStatus };

export const invoices: Invoice[] = [
  { id: "i1", vendor: "MSC Cruises", kind: "Cruise line", ref: "INV-2026-0418", amount: "€6,920", due: "15 Nov 2026", status: "Overdue" },
  { id: "i2", vendor: "Hilton Hotels", kind: "Hotel chain", ref: "INV-2026-0421", amount: "€9,180", due: "30 Nov 2026", status: "Sent" },
  { id: "i3", vendor: "Anantara Hotels", kind: "Luxury resorts", ref: "INV-2026-0422", amount: "€4,350", due: "30 Nov 2026", status: "Sent" },
  { id: "i4", vendor: "Emirates", kind: "Airline", ref: "INV-2026-0402", amount: "€12,400", due: "31 Oct 2026", status: "Paid" },
  { id: "i5", vendor: "CiaoPass", kind: "City pass", ref: "INV-2026-0399", amount: "€2,110", due: "31 Oct 2026", status: "Paid" },
  { id: "i6", vendor: "Sixt Rent a Car", kind: "Car rental", ref: "INV-2026-0395", amount: "€1,640", due: "28 Oct 2026", status: "Paid" },
  { id: "i7", vendor: "Kuoni Tours", kind: "Tour operator", ref: "INV-2026-0388", amount: "€3,870", due: "25 Oct 2026", status: "Paid" },
  { id: "i8", vendor: "Accor Hotels", kind: "Hotel chain", ref: "INV-2026-0380", amount: "€7,260", due: "20 Oct 2026", status: "Paid" },
  { id: "i9", vendor: "Royal Caribbean", kind: "Cruise line", ref: "INV-2026-0372", amount: "€5,520", due: "18 Oct 2026", status: "Paid" },
  { id: "i10", vendor: "Etihad Airways", kind: "Airline", ref: "INV-2026-0366", amount: "€8,940", due: "15 Oct 2026", status: "Paid" },
  { id: "i11", vendor: "Jumeirah Group", kind: "Luxury resorts", ref: "INV-2026-0359", amount: "€6,100", due: "10 Oct 2026", status: "Paid" },
];
export const invoiceTotal = 68;

export const refunds = [
  { vendor: "Emirates", state: "Eligible", tone: "success" as const, amount: "€1,480" },
  { vendor: "CiaoPass", state: "Under review", tone: "neutral" as const, amount: "€320" },
  { vendor: "Sixt Rent a Car", state: "Not eligible", tone: "error" as const, amount: "€0" },
];

/* ---------- Commissions ---------- */
export type CommissionCategory = {
  id: string;
  category: string;
  rate: string;
  vendors: number;
  ytd: string;
  overrides: number;
  sampleVendor: string;
};

export const commissions: CommissionCategory[] = [
  { id: "c1", category: "Independent hotel", rate: "1.5%", vendors: 42, ytd: "€118,400", overrides: 0, sampleVendor: "Casa Marina Hotel" },
  { id: "c2", category: "Hotel chain", rate: "0.5%", vendors: 8, ytd: "€96,200", overrides: 0, sampleVendor: "Hilton Hotels" },
  { id: "c3", category: "Airlines", rate: "0.5%", vendors: 5, ytd: "€84,600", overrides: 1, sampleVendor: "Emirates" },
  { id: "c4", category: "Cruises", rate: "0.5%", vendors: 3, ytd: "€52,100", overrides: 0, sampleVendor: "MSC Cruises" },
  { id: "c5", category: "Tour operator", rate: "1.5%", vendors: 19, ytd: "€38,900", overrides: 0, sampleVendor: "Kuoni Tours" },
  { id: "c6", category: "MICE agency", rate: "2%", vendors: 6, ytd: "€12,400", overrides: 2, sampleVendor: "Eventful MICE" },
  { id: "c7", category: "Car rental", rate: "1%", vendors: 4, ytd: "€9,800", overrides: 0, sampleVendor: "Sixt Rent a Car" },
  { id: "c8", category: "City pass", rate: "2%", vendors: 3, ytd: "€6,300", overrides: 0, sampleVendor: "CiaoPass" },
];
export const commissionTotal = 30;

/* ---------- Subscriptions ---------- */
export type Plan = {
  id: string;
  name: string;
  detail: string;
  fee: string;
  suppliers: number;
  term: string;
  status: "Active";
  category: string;
  visibility: string;
  price: string;
  planType: string;
  rate: string;
};

export const plans: Plan[] = [
  { id: "free", name: "Free", detail: "Tourist bodies, DMOs and guides", fee: "€0", suppliers: 41, term: "Rolling", status: "Active", category: "Tourist body", visibility: "Public", price: "€0", planType: "Free", rate: "0% of booking value" },
  { id: "airline", name: "Airline", detail: "Paid · 0.5% contribution", fee: "From €8,000", suppliers: 12, term: "12 months", status: "Active", category: "Airlines", visibility: "Public", price: "€8,000", planType: "Paid", rate: "0.5% of booking value" },
  { id: "hotel-chain", name: "Hotel chain", detail: "Paid · 0.5% contribution", fee: "From €6,000", suppliers: 64, term: "12 months", status: "Active", category: "Hotel chain", visibility: "Public", price: "€6,000", planType: "Paid", rate: "0.5% of booking value" },
  { id: "independent-hotel", name: "Independent hotel", detail: "Paid · 1.5% contribution", fee: "€1,200", suppliers: 22, term: "12 months", status: "Active", category: "Independent hotel", visibility: "Public", price: "€8,000", planType: "Paid", rate: "0.5% of booking value" },
  { id: "cruises", name: "Cruises", detail: "Paid · 0.5% contribution", fee: "€8,000", suppliers: 9, term: "12 months", status: "Active", category: "Cruises", visibility: "Public", price: "€8,000", planType: "Paid", rate: "0.5% of booking value" },
  { id: "tour-operator", name: "Tour operator", detail: "Paid · 1.5% contribution", fee: "€3,000", suppliers: 54, term: "12 months", status: "Active", category: "Tour operator", visibility: "Public", price: "€3,000", planType: "Paid", rate: "1.5% of booking value" },
];

export const planCategories = ["Tourist body", "Airlines", "Hotel chain", "Independent hotel", "Cruises", "Tour operator", "MICE agency"];
export const launchOffers = ["None", "First year free", "50% off first year", "In kind instead"];

export const planIncludes = [
  { label: "Catalogue listing", included: true },
  { label: "Extended distribution", included: true },
  { label: "Campaigns and featured slots", included: false },
  { label: "Advanced reporting", included: true },
  { label: "API integration", included: false },
];

/* ---------- Vendor subscription ---------- */
export type VendorSubscription = {
  id: string;
  name: string;
  plan: string;
  fee: string;
  started: string;
  renews: string;
  renewsNote: string;
  status: string;
  launchOffer: string;
  inKind: string;
  renewsAt: string;
  invoices: { ref: string; period: string; amount: string; status: string }[];
  upgrade: { submitted: string; plan: string; from: string; fee: string; extra: string; by: string };
};

const emirates: VendorSubscription = {
  id: "emirates",
  name: "Emirates",
  plan: "Airline · negotiated",
  fee: "€8,000",
  started: "1 January 2026",
  renews: "1 January 2027",
  renewsNote: "Automatic",
  status: "Active",
  launchOffer: "Waived €8,000",
  inKind: "Settled",
  renewsAt: "€8,000",
  invoices: [
    { ref: "INV-2026-0118", period: "January to December 2026", amount: "€8,000", status: "Paid" },
    { ref: "INV-2025-0092", period: "January to December 2025", amount: "€8,000", status: "Paid" },
    { ref: "INV-2024-0071", period: "March to December 2024", amount: "€6,400", status: "Paid" },
  ],
  upgrade: { submitted: "28 October", plan: "Airline · premium", from: "Airline · negotiated", fee: "€12,000", extra: "An extra €4,000 a year", by: "f.saeed@emirates.com" },
};

export const vendorSubscriptions: Record<string, VendorSubscription> = { emirates };

export function getVendorSubscription(id: string): VendorSubscription {
  return (
    vendorSubscriptions[id] ?? {
      ...emirates,
      id,
      name: id.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
    }
  );
}
