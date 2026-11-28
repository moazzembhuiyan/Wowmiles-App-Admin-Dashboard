"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ROUTE_PROGRESS_START } from "./route-progress-events";

/**
 * Thin top loading bar shown while navigating between pages.
 * Starts on internal link clicks, back/forward, and startRouteProgress(); finishes when the path changes.
 */
export function RouteProgress() {
  const pathname = usePathname();
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);
  const tick = useRef<ReturnType<typeof setInterval> | null>(null);
  const failsafe = useRef<ReturnType<typeof setTimeout> | null>(null);
  const finishRef = useRef<() => void>(() => {});

  useEffect(() => {
    function stopTimers() {
      if (tick.current) clearInterval(tick.current);
      if (failsafe.current) clearTimeout(failsafe.current);
    }

    function start() {
      stopTimers();
      setVisible(true);
      setProgress(8);
      // Ease toward 90% and wait for the real navigation to finish.
      tick.current = setInterval(() => setProgress((p) => p + (90 - p) * 0.12), 180);
      failsafe.current = setTimeout(finish, 12000);
    }

    function finish() {
      stopTimers();
      setProgress(100);
      setTimeout(() => {
        setVisible(false);
        setProgress(0);
      }, 250);
    }

    finishRef.current = finish;

    function onClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as Element).closest("a");
      if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) return;
      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname) return;
      start();
    }

    document.addEventListener("click", onClick);
    window.addEventListener("popstate", start);
    window.addEventListener(ROUTE_PROGRESS_START, start);

    return () => {
      stopTimers();
      document.removeEventListener("click", onClick);
      window.removeEventListener("popstate", start);
      window.removeEventListener(ROUTE_PROGRESS_START, start);
    };
  }, []);

  // Path changed → navigation finished.
  useEffect(() => {
    finishRef.current();
  }, [pathname]);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-[3px]"
      style={{ opacity: visible ? 1 : 0, transition: "opacity 200ms" }}
    >
      <div
        className="h-full bg-brand shadow-[0_0_8px_rgba(63,74,184,0.6)]"
        style={{ width: `${progress}%`, transition: "width 200ms ease-out" }}
      />
    </div>
  );
}
