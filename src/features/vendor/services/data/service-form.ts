import { SERVICE_TYPES, type Service, type ServiceType } from "./services";

export type ServiceValues = {
  name: string;
  code: string;
  type: ServiceType;
  destinations: string;
  availableFrom: string;
  availableUntil: string;
  conditions: string;
};

export type ServiceErrors = Partial<Record<keyof ServiceValues, string>>;

export const EMPTY_SERVICE: ServiceValues = {
  name: "",
  code: "",
  type: SERVICE_TYPES[0],
  destinations: "",
  availableFrom: "",
  availableUntil: "",
  conditions: "",
};

export function valuesFromService(s: Service): ServiceValues {
  return {
    name: s.name,
    code: s.code,
    type: s.type,
    destinations: s.destinations,
    availableFrom: s.availableFrom,
    availableUntil: s.availableUntil,
    conditions: s.conditions,
  };
}

/** Name and code are the minimum needed to keep a draft. Duplicate codes are caught by the backend. */
export function validateDraft(values: ServiceValues): ServiceErrors {
  const errors: ServiceErrors = {};
  if (!values.name.trim()) errors.name = "Enter a name agents will recognise";
  const code = values.code.trim();
  if (!code) errors.code = "Enter your reference code";
  else if (!/^[A-Za-z0-9._/-]{1,40}$/.test(code)) errors.code = "Use letters, numbers, dots, slashes or dashes (up to 40)";
  if (values.availableUntil && values.availableFrom && values.availableUntil < values.availableFrom) {
    errors.availableUntil = "The end date must be after the start date";
  }
  return errors;
}

export function validateSubmission(values: ServiceValues): ServiceErrors {
  const errors = validateDraft(values);
  if (!values.availableFrom) errors.availableFrom = "Choose a start date";
  return errors;
}
