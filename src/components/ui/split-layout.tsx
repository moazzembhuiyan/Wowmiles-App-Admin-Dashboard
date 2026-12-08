import type { ReactNode } from "react";

/** Main column plus a fixed-width aside that stacks below on small screens. */
export function SplitLayout({ children, aside }: { children: ReactNode; aside: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-5 lg:flex-row">
      <div className="flex w-full min-w-0 flex-1 flex-col gap-4">{children}</div>
      <aside className="flex w-full shrink-0 flex-col gap-4 lg:w-[340px]">{aside}</aside>
    </div>
  );
}
