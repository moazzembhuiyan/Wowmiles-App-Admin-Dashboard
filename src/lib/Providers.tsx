"use client";

import { Suspense, type ReactNode } from "react";
import { Toaster } from "react-hot-toast";
import { RouteProgress } from "@/components/layout/route-progress";

/** App-wide client providers: the top route progress bar and toasts for API feedback. */
export default function Providers({ children }: { children: ReactNode }) {
  return (
    <>
      <Suspense fallback={null}>
        <RouteProgress />
      </Suspense>
      {children}
      <Toaster position="top-center" toastOptions={{ style: { fontSize: 14 } }} />
    </>
  );
}
