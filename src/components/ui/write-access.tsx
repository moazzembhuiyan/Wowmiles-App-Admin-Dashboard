"use client";

import { createContext, useContext, type ReactNode } from "react";

/** Whether the signed-in user may change data on the current page. Portals narrow it; the default allows writes. */
export const WriteAccessContext = createContext(true);

export function useWriteAccess() {
  return useContext(WriteAccessContext);
}

/** Renders children only when the current user may write. */
export function WriteGate({ children }: { children: ReactNode }) {
  return useWriteAccess() ? <>{children}</> : null;
}
