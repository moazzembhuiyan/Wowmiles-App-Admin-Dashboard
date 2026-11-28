import Link from "next/link";
import type { ReactNode } from "react";
import { Button, buttonClass } from "@/components/ui";
import { cn } from "@/lib/cn";

const ctaClass = "w-full rounded-[14px]";

export function AuthHead({ title, subtitle }: { title: string; subtitle?: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <h1 className="text-[28px] font-extrabold leading-[34px] tracking-[-0.8px] text-ink sm:text-[32px] sm:leading-[38px]">
        {title}
      </h1>
      {subtitle && <p className="text-[16px] leading-6 tracking-[-0.016px] text-ink-tertiary">{subtitle}</p>}
    </div>
  );
}

/** Tinted square icon above a status heading. Pass tone classes such as `bg-success-subtle`. */
export function AuthBadge({ className, children }: { className: string; children: ReactNode }) {
  return <div className={cn("flex size-[52px] items-center justify-center rounded-2xl", className)}>{children}</div>;
}

/** Full-width primary link, e.g. "Back to sign in". */
export function AuthCta({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className={buttonClass({ variant: "primary", size: "lg", className: ctaClass })}>
      {children}
    </Link>
  );
}

/** Full-width primary submit button for auth forms. */
export function AuthSubmit({ children, pending = false }: { children: ReactNode; pending?: boolean }) {
  return (
    <Button type="submit" variant="primary" size="lg" className={ctaClass} disabled={pending} aria-busy={pending}>
      {children}
    </Button>
  );
}

export function AuthTextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="flex w-full items-center justify-center text-[14px] font-semibold leading-5 text-brand hover:underline"
    >
      {children}
    </Link>
  );
}
