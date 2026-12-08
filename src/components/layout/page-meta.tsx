"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

export type PageMetaValue = { title: string; subtitle?: string; actions?: ReactNode };

type PageMetaContextValue = {
  meta: Pick<PageMetaValue, "title" | "subtitle">;
  setMeta: (meta: Pick<PageMetaValue, "title" | "subtitle">) => void;
  actionsSlot: HTMLElement | null;
  setActionsSlot: (el: HTMLElement | null) => void;
};

const PageMetaContext = createContext<PageMetaContextValue | null>(null);

function usePageMetaContext() {
  const ctx = useContext(PageMetaContext);
  if (!ctx) throw new Error("Page meta hooks must be used within PageMetaProvider.");
  return ctx;
}

export function PageMetaProvider({ children }: { children: ReactNode }) {
  const [meta, setMeta] = useState<PageMetaContextValue["meta"]>({ title: "" });
  const [actionsSlot, setActionsSlot] = useState<HTMLElement | null>(null);
  return (
    <PageMetaContext.Provider value={{ meta, setMeta, actionsSlot, setActionsSlot }}>
      {children}
    </PageMetaContext.Provider>
  );
}

export function usePageMetaValue() {
  return usePageMetaContext().meta;
}

/** Mount point in the top bar where the current page's `actions` are rendered. */
export function PageActionsSlot() {
  const { setActionsSlot } = usePageMetaContext();
  return <div ref={setActionsSlot} className="contents" />;
}

/**
 * Render once at the top of every page. Sets the top-bar title/subtitle and
 * portals `actions` into the header, so they stay live as page state changes.
 */
export function PageMeta({ title, subtitle, actions }: PageMetaValue) {
  const { setMeta, actionsSlot } = usePageMetaContext();
  useEffect(() => {
    setMeta({ title, subtitle });
  }, [title, subtitle, setMeta]);
  return actions && actionsSlot ? createPortal(actions, actionsSlot) : null;
}
