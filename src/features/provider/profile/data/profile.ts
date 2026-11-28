export type ProfileForm = {
  tradingName: string;
  city: string;
  country: string;
  description: string;
  phone: string;
  email: string;
  website: string;
};

export type ProfileErrors = Partial<Record<keyof ProfileForm, string>>;

export const DESCRIPTION_LIMIT = 280;

/** Country names shown in the form, mapped to the ISO codes the backend stores. */
export const COUNTRY_CODES: Record<string, string> = {
  "United Arab Emirates": "AE",
  Oman: "OM",
  Qatar: "QA",
  "Saudi Arabia": "SA",
  Bahrain: "BH",
  Kuwait: "KW",
  Portugal: "PT",
  Spain: "ES",
  France: "FR",
  Italy: "IT",
  Greece: "GR",
  Turkey: "TR",
  Egypt: "EG",
  Jordan: "JO",
  "United Kingdom": "GB",
};

export const countries = Object.keys(COUNTRY_CODES);

/** Category is assigned by Beverly and cannot be edited by the provider. */
export const providerCategory = "Experience provider";

export type AccountRow = { label: string; sub?: string; value: string };
