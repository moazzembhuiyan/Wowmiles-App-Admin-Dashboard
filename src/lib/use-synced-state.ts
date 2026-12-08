import { useState } from "react";

/**
 * `useState` seeded from a server prop that resets when the prop changes, so optimistic edits
 * give way to fresh data after a revalidation instead of going stale.
 */
export function useSyncedState<T>(source: T) {
  const [state, setState] = useState(source);
  const [seen, setSeen] = useState(source);
  if (seen !== source) {
    setSeen(source);
    setState(source);
  }
  return [state, setState] as const;
}
