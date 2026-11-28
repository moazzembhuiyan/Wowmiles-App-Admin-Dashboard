import type { FileMeta } from "@/components/ui";

export type ApplicationDraft = {
  legalName: string;
  tradingName: string;
  country: string;
  contactEmail: string;
  category: string;
  registrationNumber: string;
  tradeLicence: FileMeta | null;
  bankLetter: FileMeta | null;
};

export type ApplicationErrors = Partial<Record<keyof ApplicationDraft, string>>;

export const emptyDraft: ApplicationDraft = {
  legalName: "",
  tradingName: "",
  country: "",
  contactEmail: "",
  category: "",
  registrationNumber: "",
  tradeLicence: null,
  bankLetter: null,
};

export const COUNTRIES = [
  "Australia",
  "Egypt",
  "France",
  "Germany",
  "Greece",
  "India",
  "Italy",
  "Japan",
  "Malaysia",
  "Maldives",
  "Singapore",
  "Spain",
  "Thailand",
  "Turkey",
  "United Arab Emirates",
  "United Kingdom",
  "United States",
];

export const SUPPLIER_CATEGORIES = [
  "Airlines",
  "Hotels and resorts",
  "Car rental",
  "Airport transfers",
  "Tours and experiences",
  "Cruises",
  "Dining",
];
