import type { Metadata } from "next";
import InvoicesContainer from "./_components/InvoicesContainer";

export const metadata: Metadata = { title: "Finance" };

export default function FinancePage() {
  return <InvoicesContainer />;
}
