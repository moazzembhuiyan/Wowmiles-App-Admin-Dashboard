import type { AuthPortal } from "./portal";

/** Admin portal defaults for the auth screens. */
export const adminPortal: AuthPortal = {
  name: "WowMiles admin",
  tagline: "Verify bookings, manage vendors and keep every mile backed by a supplier commission.",
  audience: "Beverly Group staff only.",
  emailDomain: "wowmiles.com",
  accountNoun: "admin",
};

/** Branding and copy for the partner (vendor) auth screens, used on /apply. */
export const vendorPortal: AuthPortal = {
  name: "WowMiles for partners",
  tagline: "List your services, confirm reservations and see what every booking earns you.",
  audience: "For suppliers and partners listed on WowMiles.",
  emailDomain: "wowmiles.com",
  accountNoun: "partner",
  apply: { label: "Not listed yet? Apply to join", href: "/apply" },
};
