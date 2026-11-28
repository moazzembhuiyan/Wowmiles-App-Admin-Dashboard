import { DESCRIPTION_LIMIT, type ProfileErrors, type ProfileForm } from "./profile";

const EMAIL = /^\S+@\S+\.\S+$/;
const PHONE = /^\+?[\d\s()-]{7,20}$/;
const WEBSITE = /^(https?:\/\/)?([\w-]+\.)+[a-z]{2,}(\/\S*)?$/i;
const INSTAGRAM = /^@?[\w.]{1,30}$/;

export function validateProfile(form: ProfileForm): ProfileErrors {
  const errors: ProfileErrors = {};
  if (!form.tradingName.trim()) errors.tradingName = "Enter your trading name";
  if (!form.city.trim()) errors.city = "Enter a city";
  if (!form.description.trim()) errors.description = "Tell agents what you offer";
  else if (form.description.length > DESCRIPTION_LIMIT) errors.description = `Keep it under ${DESCRIPTION_LIMIT} characters`;
  if (!PHONE.test(form.phone.trim())) errors.phone = "Enter a valid phone number";
  if (!EMAIL.test(form.email.trim())) errors.email = "Enter a valid email address";
  if (form.website.trim() && !WEBSITE.test(form.website.trim())) errors.website = "Enter a valid web address";
  if (form.instagram.trim() && !INSTAGRAM.test(form.instagram.trim())) errors.instagram = "Enter a valid Instagram handle";
  if (!form.hours.trim()) errors.hours = "Enter your opening hours";
  return errors;
}

export const isDirty = (a: ProfileForm, b: ProfileForm) =>
  (Object.keys(a) as (keyof ProfileForm)[]).some((key) => a[key] !== b[key]);
