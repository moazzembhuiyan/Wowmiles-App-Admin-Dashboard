import type { AuthPortal } from "@/features/auth/portal";

/** Branding and copy for the partner (vendor) auth screens. */
export const vendorPortal: AuthPortal = {
  name: "WowMiles for partners",
  tagline: "List your services, confirm reservations and see what every booking earns you.",
  audience: "For suppliers and partners listed on WowMiles.",
  emailDomain: "wowmiles.com",
  accountNoun: "partner",
  apply: { label: "Not listed yet? Apply to join", href: "/apply" },
};
