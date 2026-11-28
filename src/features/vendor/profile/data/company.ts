import type { FileMeta } from "@/components/ui";
import type { UploadRules } from "@/lib/validate-upload";

export const DESCRIPTION_LIMIT = 300;

export type CompanyProfile = {
  legalName: string;
  tradingName: string;
  country: string;
  category: string;
  description: string;
  contactName: string;
  email: string;
  phone: string;
  supportEmail: string;
  bookingLink: string;
  logo: FileMeta;
};

export type CompanyErrors = Partial<Record<keyof CompanyProfile, string>>;

/** Props shared by the cards that edit part of the company profile. */
export type CompanyCardProps = {
  form: CompanyProfile;
  errors: CompanyErrors;
  onChange: <K extends keyof CompanyProfile>(key: K, value: CompanyProfile[K]) => void;
};

export const initialCompany: CompanyProfile = {
  legalName: "Emirates Airline",
  tradingName: "Emirates",
  country: "United Arab Emirates",
  category: "Airlines",
  description: "Flagship carrier of the UAE, flying to 140 destinations from Dubai.",
  contactName: "Farah Saeed",
  email: "f.saeed@emirates.com",
  phone: "+971 4 708 1111",
  supportEmail: "partners@emirates.com",
  bookingLink: "https://www.emirates.com/booking",
  logo: { name: "emirates-logo.svg", size: 6_400 },
};

export const LOGO_RULES: UploadRules = {
  types: ["image/svg+xml", "image/png"],
  typeLabel: "an SVG or PNG",
  maxMb: 2,
};
