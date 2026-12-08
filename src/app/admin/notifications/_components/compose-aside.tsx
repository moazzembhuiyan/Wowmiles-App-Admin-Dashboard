import { ShieldCheck } from "lucide-react";
import { Callout } from "@/components/ui";

export function ComposeAside() {
  return (
    <div className="flex w-full flex-col gap-4 lg:w-[340px] lg:shrink-0">
      <Callout tone="info" title="Who it reaches">
        All agents means every verified consultant, not every account. Unverified sign-ups and suspended agents are
        excluded.
      </Callout>
      <Callout tone="neutral" icon={ShieldCheck} title="Push needs consent">
        Agents who turned push off in their profile only get the in-app copy. The number above is the ceiling, not the
        delivery count.
      </Callout>
    </div>
  );
}
