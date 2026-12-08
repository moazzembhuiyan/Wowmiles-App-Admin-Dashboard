import type { Metadata } from "next";
import ServicesContainer from "./_components/ServicesContainer";

export const metadata: Metadata = { title: "Services" };

export default function ServicesPage() {
  return <ServicesContainer />;
}
