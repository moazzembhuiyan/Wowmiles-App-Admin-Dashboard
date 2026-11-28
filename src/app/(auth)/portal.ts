import type { AuthPortal } from "@/features/auth/portal";

/** Admin portal defaults for the auth screens. Other portals define their own. */
export const adminPortal: AuthPortal = {
  name: "WowMiles admin",
  tagline: "Verify bookings, manage vendors and keep every mile backed by a supplier commission.",
  audience: "Beverly Group staff only.",
  emailDomain: "wowmiles.com",
  accountNoun: "admin",
};

/** Demo recipient used when a reset page is opened without an email in the URL. */
export const demoEmail = `amira@${adminPortal.emailDomain}`;
