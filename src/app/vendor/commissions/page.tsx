import type { Metadata } from "next";
import { CommissionsContainer } from "./_components/CommissionsContainers";

export const metadata: Metadata = { title: "Commissions" };

export default function CommissionsPage() {
  return <CommissionsContainer />;
}
