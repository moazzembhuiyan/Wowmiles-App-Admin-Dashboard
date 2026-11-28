import { DESTINATION_OPTIONS, SERVICE_TYPES, services, type Service, type ServiceType } from "./services";

export type ServiceValues = {
  name: string;
  code: string;
  type: ServiceType;
  destinations: string;
  description: string;
  availableFrom: string;
  availableUntil: string;
  conditions: string;
};

export type ServiceErrors = Partial<Record<keyof ServiceValues, string>>;

export const EMPTY_SERVICE: ServiceValues = {
  name: "",
  code: "",
  type: SERVICE_TYPES[0],
  destinations: DESTINATION_OPTIONS[0],
  description: "",
  availableFrom: "2026-12-01",
  availableUntil: "",
  conditions: "",
};

export function valuesFromService(s: Service): ServiceValues {
  return {
    name: s.name,
    code: s.code,
    type: s.type,
    destinations: DESTINATION_OPTIONS.includes(s.destinations) ? s.destinations : DESTINATION_OPTIONS[0],
    description: s.description,
    availableFrom: s.availableFrom,
    availableUntil: s.availableUntil,
    conditions: s.conditions,
  };
}

/** Name and code are the minimum needed to keep a draft. */
export function validateDraft(values: ServiceValues, editingId?: string): ServiceErrors {
  const errors: ServiceErrors = {};
  if (!values.name.trim()) errors.name = "Enter a name agents will recognise";
  const code = values.code.trim();
  if (!code) errors.code = "Enter your reference code";
  else if (!/^[A-Za-z0-9-]{3,20}$/.test(code)) errors.code = "Use 3 to 20 letters, numbers or dashes";
  else if (services.some((s) => s.id !== editingId && s.code.toLowerCase() === code.toLowerCase())) {
    errors.code = "That code is already used by another service";
  }
  return errors;
}

export function validateSubmission(values: ServiceValues, editingId?: string): ServiceErrors {
  const errors = validateDraft(values, editingId);
  if (!values.description.trim()) errors.description = "Describe what is included";
  if (!values.availableFrom) errors.availableFrom = "Choose a start date";
  if (values.availableUntil && values.availableFrom && values.availableUntil < values.availableFrom) {
    errors.availableUntil = "The end date must be after the start date";
  }
  return errors;
}
