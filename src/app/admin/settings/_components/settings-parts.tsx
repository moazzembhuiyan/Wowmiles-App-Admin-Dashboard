import type { ComponentProps } from "react";
import { Input } from "@/components/ui";

/** Card heading used above a block of setting rows. */
export function SectionTitle({ title, hint }: { title: string; hint: string }) {
  return (
    <div className="px-5 pb-3 pt-5">
      <h2 className="text-[20px] font-semibold leading-7 text-ink">{title}</h2>
      <p className="text-[14px] leading-5 text-ink-tertiary">{hint}</p>
    </div>
  );
}

/** Input sized by a wrapper, for the right-hand side of a `SettingRow`. */
export function SettingInput({ widthClass, ...props }: { widthClass: string } & ComponentProps<typeof Input>) {
  return (
    <div className={`w-full ${widthClass}`}>
      <Input {...props} />
    </div>
  );
}
