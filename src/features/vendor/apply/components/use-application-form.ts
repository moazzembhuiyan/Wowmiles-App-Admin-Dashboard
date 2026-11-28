import { useState, useSyncExternalStore } from "react";
import type { ApplicationDraft, ApplicationErrors } from "@/features/vendor/apply/data/application";
import { draftStore } from "@/features/vendor/apply/data/draft-store";

/** The shared application draft plus per-step validation errors that clear as a field is edited. */
export function useApplicationForm() {
  const draft = useSyncExternalStore(draftStore.subscribe, draftStore.getSnapshot, draftStore.getServerSnapshot);
  const [errors, setErrors] = useState<ApplicationErrors>({});

  const change = (patch: Partial<ApplicationDraft>) => {
    draftStore.update(patch);
    setErrors((e) => ({ ...e, ...Object.fromEntries(Object.keys(patch).map((key) => [key, undefined])) }));
  };

  const setError = (key: keyof ApplicationDraft, message: string | undefined) =>
    setErrors((e) => ({ ...e, [key]: message }));

  return { draft, errors, setErrors, change, setError, clear: draftStore.clear };
}
