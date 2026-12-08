/**
 * Everything that differs between the admin, provider and vendor portals.
 * Auth components take this as a prop and never hardcode portal copy.
 */
export type AuthPortal = {
  /** Shown in the brand panel and page titles, e.g. "WowMiles admin". */
  name: string;
  /** Supporting line under the name in the brand panel. */
  tagline: string;
  /** Who may sign in, shown under the "Sign in" heading. */
  audience: string;
  /** Only addresses at this domain can request a reset link, e.g. "wowmiles.com". */
  emailDomain: string;
  /** Noun used in the "no account" message, e.g. "admin". */
  accountNoun: string;
  /** Optional "apply" link shown under the sign-in form, for portals that onboard new partners. */
  apply?: { label: string; href: string };
};

/** Branding and copy for the partner (vendor) auth screens. */
export const vendorPortal: AuthPortal = {
  name: "WowMiles for partners",
  tagline: "List your services, confirm reservations and see what every booking earns you.",
  audience: "For suppliers and partners listed on WowMiles.",
  emailDomain: "wowmiles.com",
  accountNoun: "partner",
  apply: { label: "Not listed yet? Apply to join", href: "/apply" },
};
