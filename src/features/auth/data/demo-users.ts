import type { Role } from "../roles";

export type DemoUser = {
  email: string;
  password: string;
  role: Role;
  name: string;
  initials: string;
};

/**
 * Demo accounts for the frontend prototype only.
 * Replace with a real auth API before production — never ship credentials in source.
 */
export const demoUsers: DemoUser[] = [
  { email: "admin@wowmiles.com", password: "Admin@12345", role: "admin", name: "Amira Nasser", initials: "AN" },
  { email: "provider@wowmiles.com", password: "Provider@12345", role: "provider", name: "Emirates Partner Desk", initials: "EP" },
  { email: "vendor@wowmiles.com", password: "Vendor@12345", role: "vendor", name: "Anantara Partner Desk", initials: "AP" },
];

export function authenticate(email: string, password: string): DemoUser | null {
  const normalized = email.trim().toLowerCase();
  return demoUsers.find((u) => u.email === normalized && u.password === password) ?? null;
}
