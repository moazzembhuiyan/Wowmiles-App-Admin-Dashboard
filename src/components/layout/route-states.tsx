"use client";

import { useEffect } from "react";
import { LinkButton, Button } from "@/components/ui";

function StateFrame({ title, message, children }: { title: string; message: string; children: React.ReactNode }) {
  return (
    <div role="alert" className="mx-auto flex max-w-[480px] flex-col items-center px-4 py-24 text-center">
      <h1 className="text-[24px] font-semibold leading-8 text-ink">{title}</h1>
      <p className="mt-2 text-[15px] leading-6 text-ink-tertiary">{message}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>
    </div>
  );
}

/** Body for a segment's `error.tsx`: explains the failure and offers a retry. */
export function RouteError({ error, retry, homeHref }: { error: Error & { digest?: string }; retry: () => void; homeHref: string }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <StateFrame title="Something went wrong" message="This page could not be loaded. Try again, or go back to the start.">
      <Button variant="primary" size="lg" onClick={() => retry()}>
        Try again
      </Button>
      <LinkButton href={homeHref} variant="secondary" size="lg">
        Go to start
      </LinkButton>
    </StateFrame>
  );
}

/** Body for a segment's `not-found.tsx`, also used when a detail id has no match. */
export function RouteNotFound({ homeHref, homeLabel = "Go to start" }: { homeHref: string; homeLabel?: string }) {
  return (
    <StateFrame title="Page not found" message="The page or record you are looking for does not exist or was removed.">
      <LinkButton href={homeHref} variant="primary" size="lg">
        {homeLabel}
      </LinkButton>
    </StateFrame>
  );
}
