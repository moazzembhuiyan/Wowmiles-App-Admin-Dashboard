export type DocumentStatus = "Valid" | "Expiring" | "Expired" | "Pending" | "Rejected";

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
  /** Short-lived signed link to the file. */
  url: string;
};

export const NO_EXPIRY = "Does not expire";

/** Labels shown to the supplier, and the backend document type each one maps to. */
export const DOCUMENT_TYPE_CODES: Record<string, string> = {
  "Trade licence": "trade_licence",
  "Bank confirmation letter": "bank_letter",
  "Insurance certificate": "insurance",
  "IATA certificate": "iata_certificate",
  "Tax or VAT certificate": "tax_certificate",
  Other: "other",
};

export const DOCUMENT_TYPES = Object.keys(DOCUMENT_TYPE_CODES);
