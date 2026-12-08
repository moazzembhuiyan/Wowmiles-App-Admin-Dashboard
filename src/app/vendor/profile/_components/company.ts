import type { FileMeta } from "@/components/ui";
import type { UploadRules } from "@/lib/validate-upload";

export const DESCRIPTION_LIMIT = 300;

/** A logo already uploaded to the backend keeps its public url; a freshly picked one carries the new url. */
export type LogoFile = FileMeta & { url?: string };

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
  logo: LogoFile;
};

export type CompanyErrors = Partial<Record<keyof CompanyProfile, string>>;

/** Props shared by the cards that edit part of the company profile. */
export type CompanyCardProps = {
  form: CompanyProfile;
  errors: CompanyErrors;
  onChange: <K extends keyof CompanyProfile>(key: K, value: CompanyProfile[K]) => void;
};

/** The backend refuses SVG uploads, so only raster images are accepted. */
export const LOGO_RULES: UploadRules = {
  types: ["image/png", "image/jpeg", "image/webp"],
  typeLabel: "a PNG, JPG or WebP",
  maxMb: 2,
};
