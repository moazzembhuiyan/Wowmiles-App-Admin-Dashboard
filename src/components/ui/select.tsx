import { ChevronDown } from "lucide-react";
import type { SelectHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import { controlClass, type ControlSize } from "./input";

type SelectProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, "size"> & {
  size?: ControlSize;
  invalid?: boolean;
};

/** Native select with a custom chevron. Pass `<option>` children. */
export function Select({ size, invalid, className, children, ...props }: SelectProps) {
  return (
    <span className="relative block">
      <select
        {...props}
        aria-invalid={invalid || undefined}
        className={cn(controlClass({ size, invalid }), "cursor-pointer appearance-none pr-11", className)}
      >
        {children}
      </select>
      <ChevronDown size={18} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-ink-tertiary" />
    </span>
  );
}
