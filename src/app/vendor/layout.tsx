import { VendorShell } from "@/features/vendor/vendor-shell";

export default function VendorLayout({ children }: { children: React.ReactNode }) {
  return <VendorShell>{children}</VendorShell>;
}
