import type { Metadata } from "next";
import { AccountForm } from "@/features/vendor/team/components/account-form";

export const metadata: Metadata = { title: "My account" };

export default function AccountPage() {
  return <AccountForm />;
}
