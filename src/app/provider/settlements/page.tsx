import type { Metadata } from "next";
import SettlementsContainer from "./_components/SettlementsContainer";

export const metadata: Metadata = { title: "Settlements" };

export default function SettlementsPage() {
  return <SettlementsContainer />;
}
