"use server";

import { revalidatePath } from "next/cache";
import { api } from "@/lib/api";
import { run } from "@/features/vendor/action";
import { toProfileBody } from "./api";
import type { ProfileForm } from "./data/profile";

export async function saveProfile(form: ProfileForm) {
  const result = await run(() => api("/provider/profile", { method: "PATCH", body: toProfileBody(form) }), {
    PROFILE_FIELD_ADMIN_ONLY: "Your legal name can only be changed by Beverly.",
  });
  revalidatePath("/provider/profile");
  return result;
}
