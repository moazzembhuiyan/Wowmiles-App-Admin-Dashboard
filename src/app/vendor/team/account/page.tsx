import type { Metadata } from "next";
import { SampleDataNote } from "../../_shared/SampleDataNote";
import { AccountForm } from "../_components/account-form";

export const metadata: Metadata = { title: "My account" };

export default function AccountPage() {
  return (
    <div className="flex flex-col gap-5">
      <SampleDataNote />
      <AccountForm />
    </div>
  );
}
