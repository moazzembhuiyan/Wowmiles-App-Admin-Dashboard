import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Standard page container: max width, gutters, vertical rhythm. */
export function PageBody({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("mx-auto flex max-w-[1440px] flex-col gap-6 px-4 pb-10 pt-8 md:px-8", className)}>{children}</div>
  );
}

/** Block within a page with an optional heading row. */
export function PageSection({
  title,
  description,
  action,
  children,
  className,
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("flex flex-col gap-4", className)}>
      {(title || action) && (
        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0">
            {title && <h2 className="text-[20px] font-semibold leading-7 tracking-[-0.2px] text-ink">{title}</h2>}
            {description && <p className="text-[14px] leading-5 text-ink-tertiary">{description}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
