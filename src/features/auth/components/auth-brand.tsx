import { Award } from "lucide-react";
import type { AuthPortal } from "@/features/auth/portal";

/** Brand gradient has no design token; it is only used on the auth screens. */
const brandGradient = "linear-gradient(143.7deg, #12152f 7.7%, #242c63 84.6%)";

const rings = [
  "left-[200px] top-[-160px] size-[560px]",
  "left-[280px] top-[-80px] size-[400px]",
  "left-[360px] top-0 size-[240px]",
];

type BrandProps = { portal: Pick<AuthPortal, "name" | "tagline"> };

/** Full-height brand panel, shown from lg up. */
export function AuthBrandPanel({ portal }: BrandProps) {
  return (
    <div
      className="relative hidden w-[44%] max-w-[620px] shrink-0 overflow-hidden lg:block"
      style={{ backgroundImage: brandGradient }}
    >
      {rings.map((ring) => (
        <div key={ring} aria-hidden className={`absolute rounded-full border border-white/[0.08] ${ring}`} />
      ))}
      <div className="absolute inset-x-0 top-1/2 flex -translate-y-1/2 flex-col gap-[18px] px-10 xl:px-[72px]">
        <div className="flex size-14 items-center justify-center rounded-[18px] bg-accent">
          <Award size={26} className="text-ink" />
        </div>
        <p className="text-[42px] font-extrabold leading-[46px] tracking-[-1.26px] text-white">{portal.name}</p>
        <p className="max-w-[460px] text-[18px] leading-7 tracking-[-0.036px] text-white/60">{portal.tagline}</p>
      </div>
    </div>
  );
}

/** Compact brand header shown below lg, where the brand panel is hidden. */
export function AuthMobileBrand({ portal }: BrandProps) {
  return (
    <div className="flex items-center gap-3 px-5 py-4 lg:hidden" style={{ backgroundImage: brandGradient }}>
      <div className="flex size-10 items-center justify-center rounded-[12px] bg-accent">
        <Award size={20} className="text-ink" />
      </div>
      <p className="text-[18px] font-extrabold text-white">{portal.name}</p>
    </div>
  );
}
