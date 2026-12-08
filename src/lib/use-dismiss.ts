"use client";

import { useEffect, useRef, type RefObject } from "react";

/**
 * Calls `onDismiss` on outside mousedown (outside every ref), Escape, and, when
 * `closeOnScroll` is set, on scroll/resize (for fixed-position popovers).
 */
export function useDismiss(
  active: boolean,
  onDismiss: () => void,
  refs: RefObject<HTMLElement | null>[],
  closeOnScroll = false,
) {
  const callback = useRef(onDismiss);
  const targets = useRef(refs);
  useEffect(() => {
    callback.current = onDismiss;
    targets.current = refs;
  });

  useEffect(() => {
    if (!active) return;
    const dismiss = () => callback.current();
    const onDown = (e: MouseEvent) => {
      if (targets.current.some((r) => r.current?.contains(e.target as Node))) return;
      dismiss();
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && dismiss();
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    if (closeOnScroll) {
      window.addEventListener("scroll", dismiss, true);
      window.addEventListener("resize", dismiss);
    }
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", dismiss, true);
      window.removeEventListener("resize", dismiss);
    };
  }, [active, closeOnScroll]);
}
