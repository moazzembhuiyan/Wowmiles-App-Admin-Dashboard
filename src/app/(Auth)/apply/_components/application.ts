import type { FileMeta } from "@/components/ui";

/** A file already stored by the backend: only its name, size and private url are kept in the browser. */
export type UploadedFile = FileMeta & { url: string };

export type ApplicationDraft = {
  legalName: string;
  contactName: string;
  tradingName: string;
  country: string;
  contactEmail: string;
  contactPhone: string;
  category: string;
  registrationNumber: string;
  tradeLicence: UploadedFile | null;
  bankLetter: UploadedFile | null;
};

export type ApplicationErrors = Partial<Record<keyof ApplicationDraft, string>>;

export const emptyDraft: ApplicationDraft = {
  legalName: "",
  contactName: "",
  tradingName: "",
  country: "",
  contactEmail: "",
  contactPhone: "",
  category: "",
  registrationNumber: "",
  tradeLicence: null,
  bankLetter: null,
};

/** ISO 3166-1 alpha-2 codes; the backend stores codes, the screens show names. */
export const COUNTRY_CODES: Record<string, string> = {
  Australia: "AU",
  Egypt: "EG",
  France: "FR",
  Germany: "DE",
  Greece: "GR",
  India: "IN",
  Italy: "IT",
  Japan: "JP",
  Malaysia: "MY",
  Maldives: "MV",
  Singapore: "SG",
  Spain: "ES",
  Thailand: "TH",
  Turkey: "TR",
  "United Arab Emirates": "AE",
  "United Kingdom": "GB",
  "United States": "US",
};

export const COUNTRIES = Object.keys(COUNTRY_CODES);

export const countryName = (code: string) =>
  COUNTRIES.find((name) => COUNTRY_CODES[name] === code.toUpperCase()) ?? "";

/** Fallback names used until the live list loads; the application page passes the backend's categories. */
export const SUPPLIER_CATEGORIES = [
  "Airlines",
  "Hotels and resorts",
  "Car rental",
  "Airport transfers",
  "Tours and experiences",
  "Cruises",
  "Dining",
];
