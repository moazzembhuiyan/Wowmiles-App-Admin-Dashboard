import type { ProviderProfile, ProviderProfileBody } from "@/redux/api/provider/profileApi";
import { COUNTRY_CODES, type AccountRow, type ProfileForm } from "./data/profile";

const NAME_BY_CODE = Object.fromEntries(Object.entries(COUNTRY_CODES).map(([name, code]) => [code, name]));

export function toProfile(data: ProviderProfile): { form: ProfileForm; account: AccountRow[]; title: string } {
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

export function toProfileBody(form: ProfileForm): ProviderProfileBody {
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
