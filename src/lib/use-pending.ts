"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Pending state for a submit. While the backend is mocked it simulates a short round trip so
 * forms show their in-flight state; when real calls arrive, pass the request itself to `run`.
 */
export function usePending(delayMs = 600) {
  const [pending, setPending] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);
  const run = useCallback(
    (done: () => void) => {
      setPending(true);
      timer.current = setTimeout(() => {
        setPending(false);
        done();
      }, delayMs);
    },
    [delayMs],
  );
  return { pending, run };
}
