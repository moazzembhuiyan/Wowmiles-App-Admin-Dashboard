import type { Metadata } from "next";
import AgreementContainer from "../_components/AgreementContainer";

export const metadata: Metadata = { title: "Agreement" };

export default function AgreementPage() {
  return <AgreementContainer />;
}
