"use client";

import { useState } from "react";

/**
 * Picks the tab for a list: an explicit `?tab=` always wins, otherwise the first tab (in `order`) whose count
 * is above 0 once the first load returns its per-tab counts. If every tab is empty the first tab is used.
 */
export function useDefaultTab<T extends string>(
  explicit: T | undefined,
  order: readonly T[],
  counts: Partial<Record<T, number>> | undefined,
): T {
  const [picked, setPicked] = useState<T | null>(explicit ?? null);
  const [seen, setSeen] = useState(explicit);
  if (seen !== explicit) {
    setSeen(explicit);
    setPicked(explicit ?? null);
  }
  if (picked === null && counts) {
    const first = order[0];
    setPicked((counts[first] ?? 0) > 0 ? first : (order.find((t) => (counts[t] ?? 0) > 0) ?? first));
  }
  return picked ?? order[0];
}
