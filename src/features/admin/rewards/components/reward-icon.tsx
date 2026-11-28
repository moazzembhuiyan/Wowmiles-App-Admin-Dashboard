import { Building2, Gift, Globe, Plane, Star, Wallet, type LucideIcon } from "lucide-react";
import type { RewardIcon } from "@/features/admin/rewards/data/rewards";

const icons: Record<RewardIcon, { Icon: LucideIcon; gradient: string }> = {
  globe: { Icon: Globe, gradient: "from-brand to-[#7480e6]" },
  wallet: { Icon: Wallet, gradient: "from-ink-tertiary to-[#8a93a6]" },
  star: { Icon: Star, gradient: "from-warning-ink to-accent" },
  plane: { Icon: Plane, gradient: "from-brand to-[#6a76e0]" },
  building: { Icon: Building2, gradient: "from-ink to-ink-tertiary" },
  gift: { Icon: Gift, gradient: "from-brand to-[#8f98ef]" },
};

/** Gradient tile with the reward's category glyph. */
export function RewardThumb({ icon }: { icon: RewardIcon }) {
  const { Icon, gradient } = icons[icon];
  return (
    <span
      className={`flex size-10 shrink-0 items-center justify-center rounded-xl bg-linear-to-br text-white ${gradient}`}
    >
      <Icon size={18} />
    </span>
  );
}
