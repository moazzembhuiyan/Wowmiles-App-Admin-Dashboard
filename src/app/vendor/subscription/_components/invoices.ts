export const INVOICE_KINDS = ["Commission", "Campaign", "Subscription"] as const;
export type InvoiceKind = (typeof INVOICE_KINDS)[number];

export type Invoice = {
  id: string;
  kind: InvoiceKind;
  issued: string;
  description: string;
  amount: number;
  /** Set while the invoice is unpaid, e.g. "Due in 7 days". */
  due?: string;
};

export const invoices: Invoice[] = [
  { id: "CON-2026-10", kind: "Commission", issued: "1 Nov 2026", description: "October reservations", amount: 3210, due: "Due in 7 days" },
  { id: "CON-2026-09", kind: "Commission", issued: "1 Oct 2026", description: "September reservations", amount: 2941 },
  { id: "CON-2026-08", kind: "Commission", issued: "1 Sep 2026", description: "August reservations", amount: 2564 },
  { id: "CAM-2026-03", kind: "Campaign", issued: "1 Sep 2026", description: "Summer 2× campaign budget", amount: 2400 },
  { id: "CON-2026-07", kind: "Commission", issued: "1 Aug 2026", description: "July reservations", amount: 3021 },
  { id: "SUB-2026-001", kind: "Subscription", issued: "1 Jan 2026", description: "Annual fee 2026", amount: 8000 },
  { id: "CON-2026-06", kind: "Commission", issued: "1 Jul 2026", description: "June reservations", amount: 2788 },
  { id: "CON-2026-05", kind: "Commission", issued: "1 Jun 2026", description: "May reservations", amount: 2652 },
  { id: "CAM-2026-02", kind: "Campaign", issued: "1 May 2026", description: "Spring bonus miles budget", amount: 1800 },
  { id: "CON-2026-04", kind: "Commission", issued: "1 May 2026", description: "April reservations", amount: 2493 },
  { id: "CON-2026-03", kind: "Commission", issued: "1 Apr 2026", description: "March reservations", amount: 2317 },
  { id: "CON-2026-02", kind: "Commission", issued: "1 Mar 2026", description: "February reservations", amount: 1986 },
  { id: "CON-2026-01", kind: "Commission", issued: "1 Feb 2026", description: "January reservations", amount: 2105 },
];

export const paymentReference = (invoice: Invoice) => `EK-WM-${invoice.id}`;
