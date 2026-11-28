import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

/** "Back to list" link shown at the top of detail pages. */
export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex w-fit items-center gap-1.5 self-start text-[14px] font-medium leading-5 text-ink-tertiary hover:text-brand"
    >
      <ArrowLeft size={16} />
      {children}
    </Link>
  );
}
