import { api } from "@/lib/api";
import { COUNTRY_CODES, type AccountRow, type ProfileForm } from "./data/profile";

type ApiProfile = {
  legalName: string;
  tradingName: string;
  country: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  address: { city: string };
  website: string;
  description: string;
};

const NAME_BY_CODE = Object.fromEntries(Object.entries(COUNTRY_CODES).map(([name, code]) => [code, name]));

export async function getProfile(): Promise<{ form: ProfileForm; account: AccountRow[]; title: string }> {
  const { data } = await api<ApiProfile>("/provider/profile");
  return {
    title: data.tradingName || data.legalName || "Company profile",
    form: {
      tradingName: data.tradingName,
      city: data.address?.city ?? "",
      country: NAME_BY_CODE[data.country] ?? "United Arab Emirates",
      description: data.description,
      phone: data.contactPhone,
      email: data.contactEmail,
      website: data.website,
    },
    account: [
      { label: "Legal name", sub: "Set by Beverly", value: data.legalName || "Not set" },
      { label: "Contact person", value: data.contactName || "Not set" },
    ],
  };
}

export function toProfileBody(form: ProfileForm) {
  const website = form.website.trim();
  return {
    tradingName: form.tradingName.trim(),
    country: COUNTRY_CODES[form.country] ?? "",
    contactPhone: form.phone.trim(),
    contactEmail: form.email.trim(),
    address: { city: form.city.trim() },
    website: website && !/^https?:\/\//i.test(website) ? `https://${website}` : website,
    description: form.description.trim(),
  };
}
