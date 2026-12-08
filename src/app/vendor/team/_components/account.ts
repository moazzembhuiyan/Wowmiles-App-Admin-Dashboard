export type Profile = { name: string; jobTitle: string; phone: string };
export type Passwords = { current: string; next: string; confirm: string };
export type PreferenceKey = "reservations" | "statements" | "budgets" | "support" | "weekly";

export const PASSWORD_MIN_LENGTH = 10;

export const initialProfile: Profile = {
  name: "Farah Saeed",
  jobTitle: "Partnerships Manager",
  phone: "+971 4 708 1142",
};

export const noPasswords: Passwords = { current: "", next: "", confirm: "" };

export const accountEmail = "f.saeed@emirates.com";

export const preferenceRows: { key: PreferenceKey; title: string; hint: string }[] = [
  { key: "reservations", title: "A reservation needs confirming", hint: "Daily summary" },
  { key: "statements", title: "A statement is ready", hint: "Monthly" },
  { key: "budgets", title: "A campaign budget is nearly spent", hint: "At 80%" },
  { key: "support", title: "Beverly replies in Support", hint: "Straight away" },
  { key: "weekly", title: "Weekly performance summary", hint: "Monday mornings" },
];

export const initialPreferences: Record<PreferenceKey, boolean> = {
  reservations: true,
  statements: true,
  budgets: true,
  support: true,
  weekly: false,
};
