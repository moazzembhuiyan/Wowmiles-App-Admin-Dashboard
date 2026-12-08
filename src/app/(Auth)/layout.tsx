import { Award } from "lucide-react";
import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="hidden flex-col justify-between bg-brand p-12 text-white lg:flex">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-white/15">
            <Award size={22} />
          </span>
          <span className="text-lg font-bold">WowMiles</span>
        </div>
        <div className="max-w-md space-y-4">
          <h1 className="text-4xl font-extrabold leading-tight">Rewarding every booking your partners make.</h1>
          <p className="text-white/80">
            One sign-in for the admin console, provider portal and supplier portal.
          </p>
        </div>
        <p className="text-sm text-white/60">© {new Date().getFullYear()} WowMiles</p>
      </aside>
      <main className="flex items-center justify-center bg-surface px-6 py-12">
        <div className="w-full max-w-[420px]">{children}</div>
      </main>
    </div>
  );
}
