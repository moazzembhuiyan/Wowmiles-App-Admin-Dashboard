const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
import { DESCRIPTION_LIMIT, type CompanyErrors, type CompanyProfile } from "./company";

const PHONE = /^\+?[\d\s()-]{7,20}$/;

function isWebAddress(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export function validateCompany(form: CompanyProfile): CompanyErrors {
  const errors: CompanyErrors = {};
  if (!form.tradingName.trim()) errors.tradingName = "Enter the name agents know you by";
  if (!form.country) errors.country = "Choose a country";
  if (!form.description.trim()) errors.description = "Tell agents what you offer";
  else if (form.description.length > DESCRIPTION_LIMIT) errors.description = `Keep it under ${DESCRIPTION_LIMIT} characters`;
  if (!form.contactName.trim()) errors.contactName = "Enter a primary contact";
  if (!isEmail(form.email.trim())) errors.email = "Enter a valid email address";
  if (!PHONE.test(form.phone.trim())) errors.phone = "Enter a valid phone number";
  if (form.supportEmail.trim() && !isEmail(form.supportEmail.trim())) errors.supportEmail = "Enter a valid email address";
  if (!isWebAddress(form.bookingLink.trim())) errors.bookingLink = "Enter a full web address, starting with https://";
  return errors;
}

export const isCompanyDirty = (a: CompanyProfile, b: CompanyProfile) =>
  (Object.keys(a) as (keyof CompanyProfile)[]).some((key) =>
    key === "logo" ? a.logo.name !== b.logo.name || a.logo.url !== b.logo.url : a[key] !== b[key],
  );
