"use client";

import { useState } from "react";
import type { ActionResult } from "@/features/vendor/action";

/** Pending and error state for a dialog that calls a server action. `submit` resolves true on success. */
export function useSubmit() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submit = async (call: () => Promise<ActionResult>) => {
    setPending(true);
    setError(null);
    const result = await call();
    setPending(false);
    if (!result.ok) setError(result.error);
    return result.ok;
  };
  return { pending, error, submit };
}
