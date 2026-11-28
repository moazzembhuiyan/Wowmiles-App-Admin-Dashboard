import type { ReactNode } from "react";

/** Two-column detail page: scrolling main column plus a fixed-width aside. */
export function DetailLayout({ children, aside }: { children: ReactNode; aside: ReactNode }) {
  return (
    <div className="mx-auto flex max-w-[1440px] flex-col gap-5 px-4 pb-10 pt-8 md:px-8 lg:flex-row">
      <div className="flex min-w-0 flex-1 flex-col gap-4">{children}</div>
      <aside className="flex w-full shrink-0 flex-col gap-4 lg:w-[340px]">{aside}</aside>
    </div>
  );
}
