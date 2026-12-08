export type ProviderStatus = "Active" | "Onboarding" | "Paused";

export type Provider = {
  id: string;
  name: string;
  region: string;
  listings: number;
  liveListings: number;
  model: string;
  commission: string;
  settlement: string;
  dueMinor: number;
  awaiting: number;
  status: ProviderStatus;
};

export const COUNTRIES: { code: string; name: string }[] = [
  { code: "TH", name: "Thailand" },
  { code: "MV", name: "Maldives" },
  { code: "AE", name: "United Arab Emirates" },
  { code: "NO", name: "Norway" },
  { code: "SE", name: "Sweden" },
  { code: "LB", name: "Lebanon" },
  { code: "JO", name: "Jordan" },
  { code: "QA", name: "Qatar" },
  { code: "MA", name: "Morocco" },
  { code: "GR", name: "Greece" },
  { code: "TR", name: "Türkiye" },
  { code: "JP", name: "Japan" },
  { code: "TZ", name: "Tanzania" },
  { code: "PE", name: "Peru" },
  { code: "IS", name: "Iceland" },
  { code: "PT", name: "Portugal" },
];

export const countryName = (code: string) => COUNTRIES.find((c) => c.code === code.toUpperCase())?.name ?? (code || "Not set");
