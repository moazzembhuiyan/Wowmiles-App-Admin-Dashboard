"use client";

import { Check } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

const DURATION_MS = 3200;

/** Presentational toast. Prefer `useToast`. */
export function Toast({ message }: { message: string }) {
  return (
    <div
      role="status"
      className="fixed bottom-5 right-5 z-[60] flex max-w-[calc(100vw-2.5rem)] items-center gap-2 rounded-xl bg-ink px-4 py-3 text-[14px] font-medium text-white shadow-xl"
    >
      <Check size={16} className="shrink-0 text-success" />
      {message}
    </div>
  );
}

/**
 * Transient message: call `show("Saved")` and render `{toast}` once anywhere in
 * the component tree. `show` is stable across renders.
 */
export function useToast(): { toast: ReactNode; show: (message: string) => void } {
  const [message, setMessage] = useState("");
  const timer = useRef<number | undefined>(undefined);

  const show = useCallback((next: string) => {
    window.clearTimeout(timer.current);
    setMessage(next);
    timer.current = window.setTimeout(() => setMessage(""), DURATION_MS);
  }, []);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return { toast: message ? <Toast message={message} /> : null, show };
}
