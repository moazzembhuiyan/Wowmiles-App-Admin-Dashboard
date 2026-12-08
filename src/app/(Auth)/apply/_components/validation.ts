import type { ApplicationDraft, ApplicationErrors } from "./application";

export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

export function validateCompany(draft: ApplicationDraft): ApplicationErrors {
  const errors: ApplicationErrors = {};
  if (!draft.legalName.trim()) errors.legalName = "Enter the legal company name.";
  if (!draft.contactName.trim()) errors.contactName = "Enter your name.";
  if (!draft.tradingName.trim()) errors.tradingName = "Enter the name customers know you by.";
  if (!draft.country) errors.country = "Choose the country you are registered in.";
  if (!isEmail(draft.contactEmail.trim())) errors.contactEmail = "Enter a valid contact email address.";
  const phone = phoneDigits(draft.contactPhone);
  if (phone && (phone.length < 6 || phone.length > 15)) errors.contactPhone = "Enter a phone number of 6 to 15 digits, or leave it empty.";
  return errors;
}

/** The backend stores digits only (6 to 15). */
export const phoneDigits = (value: string) => value.replace(/\D/g, "");

export function validateDocuments(draft: ApplicationDraft): ApplicationErrors {
  const errors: ApplicationErrors = {};
  if (!draft.category) errors.category = "Choose your supplier category.";
  if (!/^[A-Za-z0-9][A-Za-z0-9\s/-]{3,29}$/.test(draft.registrationNumber.trim())) {
    errors.registrationNumber = "Enter your registration number (4 to 30 letters, numbers or dashes).";
  }
  if (!draft.tradeLicence) errors.tradeLicence = "Upload your trade licence as a PDF.";
  if (!draft.bankLetter) errors.bankLetter = "Upload your bank confirmation letter as a PDF.";
  return errors;
}
