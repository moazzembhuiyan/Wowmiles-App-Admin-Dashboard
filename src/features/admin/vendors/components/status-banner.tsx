import { CheckCircle2 } from "lucide-react";
import type { ReactNode } from "react";

/** Success message shown above a page after an action completes. */
export function StatusBanner({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="flex items-center gap-2 rounded-[14px] bg-success-subtle px-4 py-3 text-[14px] font-medium text-success-ink">
      <CheckCircle2 size={16} className="shrink-0" /> {children}
    </p>
  );
}
