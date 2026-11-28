export type BillingValues = {
  contact: string;
  email: string;
  address: string;
  vat: string;
  purchaseOrder: string;
};

export type BillingErrors = Partial<Record<keyof BillingValues, string>>;

export const BILLING_DEFAULTS: BillingValues = {
  contact: "Rania Khalil",
  email: "ap@emirates.com",
  address: "Emirates Group HQ, Airport Road, Garhoud, Dubai, United Arab Emirates",
  vat: "AE 100 1234 5678 903",
  purchaseOrder: "",
};

export const billingTerms = [
  { label: "Subscription fee", sub: "Invoiced each January", value: "Annual" },
  { label: "Commission", sub: "Invoiced on the 1st", value: "Monthly" },
  { label: "Payment due", sub: "From the invoice date", value: "14 days" },
];

export function validateBilling(values: BillingValues): BillingErrors {
  const errors: BillingErrors = {};
  if (!values.contact.trim()) errors.contact = "Enter who should receive invoices";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) errors.email = "Enter a valid email address";
  if (values.address.trim().length < 10) errors.address = "Enter the full billing address";
  if (!/^[A-Za-z]{2}[\s\dA-Za-z]{6,18}$/.test(values.vat.trim())) errors.vat = "Start with the country code, e.g. AE 100 1234 5678";
  return errors;
}
