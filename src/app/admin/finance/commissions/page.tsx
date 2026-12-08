import type { Metadata } from "next";
import CommissionsContainer from "../_components/CommissionsContainer";

export const metadata: Metadata = { title: "Commissions" };

export default function CommissionsPage() {
  return <CommissionsContainer />;
}
