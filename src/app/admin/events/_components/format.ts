/** Formats a whole-euro amount, e.g. 2000 -> "€2,000". */
export const euro = (n: number) => `€${n.toLocaleString("en-GB")}`;

/** Sponsors are charged this much per awarded mile. */
export const MILE_VALUE = 0.1;
