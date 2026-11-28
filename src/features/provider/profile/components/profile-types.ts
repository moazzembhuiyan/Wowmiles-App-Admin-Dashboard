import type { ProfileErrors, ProfileForm } from "@/features/provider/profile/data/profile";

/** Props shared by every editable card of the profile form. */
export type ProfileSectionProps = {
  form: ProfileForm;
  errors: ProfileErrors;
  onChange: <K extends keyof ProfileForm>(key: K, value: ProfileForm[K]) => void;
};
