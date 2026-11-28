export type ProviderStatus = "Active" | "Photos missing" | "Onboarding" | "Paused";

export type Provider = {
  id: string;
  name: string;
  region: string;
  listings: number;
  model: "Commission" | "Subscription" | "Negotiated";
  commission: string;
  settlement: string;
  status: ProviderStatus;
};

export const providers: Provider[] = [
  { id: "p1", name: "Anantara Experiences", region: "Maldives, Thailand", listings: 24, model: "Commission", commission: "12%", settlement: "€4,210", status: "Active" },
  { id: "p2", name: "Desert Rose Tours", region: "United Arab Emirates", listings: 11, model: "Subscription", commission: "0%", settlement: "€0", status: "Active" },
  { id: "p3", name: "Nordic Spa Collective", region: "Norway, Sweden", listings: 8, model: "Commission", commission: "15%", settlement: "€2,980", status: "Active" },
  { id: "p4", name: "Levant Culinary", region: "Lebanon, Jordan", listings: 6, model: "Negotiated", commission: "8%", settlement: "€1,450", status: "Photos missing" },
  { id: "p5", name: "Pearl Diving Co.", region: "Qatar", listings: 3, model: "Commission", commission: "12%", settlement: "€0", status: "Onboarding" },
  { id: "p6", name: "Atlas Trails", region: "Morocco", listings: 14, model: "Commission", commission: "10%", settlement: "€1,120", status: "Active" },
  { id: "p7", name: "Aegean Sailing Club", region: "Greece, Turkey", listings: 9, model: "Negotiated", commission: "9%", settlement: "€870", status: "Active" },
  { id: "p8", name: "Kyoto Table", region: "Japan", listings: 7, model: "Commission", commission: "14%", settlement: "€640", status: "Photos missing" },
  { id: "p9", name: "Serengeti Horizons", region: "Tanzania, Kenya", listings: 12, model: "Subscription", commission: "0%", settlement: "€0", status: "Active" },
  { id: "p10", name: "Andes Wellness", region: "Peru", listings: 4, model: "Commission", commission: "12%", settlement: "€0", status: "Onboarding" },
  { id: "p11", name: "Fjord & Fire", region: "Iceland", listings: 10, model: "Commission", commission: "13%", settlement: "€1,030", status: "Active" },
  { id: "p12", name: "Bosphorus Evenings", region: "Türkiye", listings: 18, model: "Negotiated", commission: "7%", settlement: "€540", status: "Paused" },
];

export const countries = [
  "Thailand", "Maldives", "United Arab Emirates", "Norway", "Sweden", "Lebanon", "Jordan",
  "Qatar", "Morocco", "Greece", "Türkiye", "Japan", "Tanzania", "Peru", "Iceland",
];
export const models = ["Commission", "Subscription", "Negotiated"];
export const settlements = ["Monthly", "Fortnightly", "Weekly"];
export const providerStatuses = ["Active", "Onboarding"];
