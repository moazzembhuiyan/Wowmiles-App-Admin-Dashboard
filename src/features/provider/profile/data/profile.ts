export type ProfileForm = {
  tradingName: string;
  city: string;
  country: string;
  description: string;
  phone: string;
  email: string;
  website: string;
  instagram: string;
  hours: string;
};

export type ProfileErrors = Partial<Record<keyof ProfileForm, string>>;

export const DESCRIPTION_LIMIT = 280;

export const countries = ["United Arab Emirates", "Oman", "Qatar", "Saudi Arabia", "Bahrain", "Kuwait"];

/** Category is assigned by Beverly and cannot be edited by the provider. */
export const providerCategory = "Experience provider";

export const initialProfile: ProfileForm = {
  tradingName: "Anantara Experiences",
  city: "Dubai",
  country: "United Arab Emirates",
  description: "Desert, sea and spa experiences across Dubai, run by Anantara’s own guides.",
  phone: "+971 4 567 8800",
  email: "experiences@anantara.com",
  website: "anantara.com/experiences",
  instagram: "@anantaraexperiences",
  hours: "Sunday to Thursday, 09:00 – 18:00 · Gulf Standard Time",
};

export const accountRows = [
  { label: "Signed in as", sub: "Owner", value: "Layla Haddad" },
  { label: "On WowMiles since", value: "Feb 2026" },
  { label: "Listings live", sub: "Of 6 total", value: "4" },
];
