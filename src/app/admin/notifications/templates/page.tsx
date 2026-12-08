import type { Metadata } from "next";
import TemplatesContainer from "../_components/TemplatesContainer";

export const metadata: Metadata = { title: "Notification templates" };

export default function TemplatesPage() {
  return <TemplatesContainer />;
}
