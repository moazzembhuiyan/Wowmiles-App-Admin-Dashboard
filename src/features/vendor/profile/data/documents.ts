export type DocumentStatus = "Valid" | "Expiring" | "Pending";

export type VendorDocument = {
  id: string;
  type: string;
  fileName: string;
  /** Display dates, e.g. "12 Jan 2026". */
  uploaded: string;
  expires: string;
  /** Who at Beverly checked it; null while it awaits review. */
  checkedBy: string | null;
  status: DocumentStatus;
};

export const NO_EXPIRY = "Does not expire";

export const DOCUMENT_TYPES = [
  "Trade licence",
  "VAT registration",
  "Bank confirmation letter",
  "Contract 2026",
  "Insurance certificate",
  "Other",
];

export const documents: VendorDocument[] = [
  { id: "licence", type: "Trade licence", fileName: "emirates-licence.pdf", uploaded: "12 Jan 2026", expires: "14 Mar 2028", checkedBy: "Amira Nasser", status: "Valid" },
  { id: "vat", type: "VAT registration", fileName: "emirates-vat.pdf", uploaded: "12 Jan 2026", expires: NO_EXPIRY, checkedBy: "Amira Nasser", status: "Valid" },
  { id: "bank", type: "Bank confirmation letter", fileName: "emirates-bank.pdf", uploaded: "12 Jan 2026", expires: "1 Dec 2026", checkedBy: "Amira Nasser", status: "Expiring" },
  { id: "contract", type: "Contract 2026", fileName: "ek-contract-2026.pdf", uploaded: "1 Jan 2026", expires: "31 Dec 2026", checkedBy: "Sara Haddad", status: "Valid" },
  { id: "insurance", type: "Insurance certificate", fileName: "ek-insurance.pdf", uploaded: "4 Feb 2026", expires: "4 Feb 2027", checkedBy: "Sara Haddad", status: "Valid" },
];

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

/** Formats a Date or an `<input type="date">` value (yyyy-mm-dd) like "4 Feb 2027". */
export function formatDocDate(value: Date | string): string {
  return dateFormat.format(typeof value === "string" ? new Date(`${value}T00:00:00`) : value);
}
