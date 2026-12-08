import type { Metadata } from "next";
import { readPaging, type SearchParams } from "@/lib/paging";
import CertificatesContainer from "./_components/CertificatesContainer";

export const metadata: Metadata = { title: "Certificates & badges" };

export default async function CertificatesPage({ searchParams }: { searchParams: SearchParams }) {
  const { page, searchTerm } = await readPaging(searchParams);
  return <CertificatesContainer page={page} searchTerm={searchTerm} />;
}
