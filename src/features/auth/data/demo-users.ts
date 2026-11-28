import type { AdminRole } from "../permissions";
import type { Role } from "../roles";

export type DemoUser = {
  email: string;
  password: string;
  role: Role;
  /** Only for admin users; defaults to administrator. */
  adminRole?: AdminRole;
  name: string;
  initials: string;
};

/**
 * Demo accounts for the frontend prototype only.
 * Replace with a real auth API before production — never ship credentials in source.
 */
export const demoUsers: DemoUser[] = [
  { email: "admin@wowmiles.com", password: "Admin@12345", role: "admin", name: "Amira Nasser", initials: "AN", adminRole: "administrator" },
  { email: "operations@wowmiles.com", password: "Operations@12345", role: "admin", name: "Marco Bellini", initials: "MB", adminRole: "operations" },
  { email: "finance@wowmiles.com", password: "Finance@12345", role: "admin", name: "Sara Haddad", initials: "SH", adminRole: "finance" },
  { email: "readonly@wowmiles.com", password: "ReadOnly@12345", role: "admin", name: "Nadia Rahman", initials: "NR", adminRole: "read_only" },
  { email: "provider@wowmiles.com", password: "Provider@12345", role: "provider", name: "Emirates Partner Desk", initials: "EP" },
  { email: "vendor@wowmiles.com", password: "Vendor@12345", role: "vendor", name: "Anantara Partner Desk", initials: "AP" },
];

export function authenticate(email: string, password: string): DemoUser | null {
  const normalized = email.trim().toLowerCase();
  return demoUsers.find((u) => u.email === normalized && u.password === password) ?? null;
}
