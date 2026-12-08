"use client";

import { useUpdateProviderProfileMutation } from "@/redux/api/provider/profileApi";
import { run } from "@/app/provider/_components/action";
import type { ProfileForm } from "./data/profile";
import { toProfileBody } from "./mappers";

export function useProfileActions() {
  const [update] = useUpdateProviderProfileMutation();
  return {
    saveProfile: (form: ProfileForm) =>
      run(() => update(toProfileBody(form)).unwrap(), {
        PROFILE_FIELD_ADMIN_ONLY: "Your legal name can only be changed by Beverly.",
      }),
  };
}
