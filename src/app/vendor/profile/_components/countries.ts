/** ISO 3166-1 alpha-2 codes; the backend stores codes, the screens show names. Copied from OLD apply/data/application.ts. */
export const COUNTRY_CODES: Record<string, string> = {
  Australia: "AU",
  Egypt: "EG",
  France: "FR",
  Germany: "DE",
  Greece: "GR",
  India: "IN",
  Italy: "IT",
  Japan: "JP",
  Malaysia: "MY",
  Maldives: "MV",
  Singapore: "SG",
  Spain: "ES",
  Thailand: "TH",
  Turkey: "TR",
  "United Arab Emirates": "AE",
  "United Kingdom": "GB",
  "United States": "US",
};

export const COUNTRIES = Object.keys(COUNTRY_CODES);

export const countryName = (code: string) =>
  COUNTRIES.find((name) => COUNTRY_CODES[name] === code.toUpperCase()) ?? "";
