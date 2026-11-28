import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageMeta } from "@/components/layout/page-meta";
import { AgencyDetail } from "@/features/vendor/network/components/agency-detail";
import { agencyTier, findAgency } from "@/features/vendor/network/data/agencies";

export const metadata: Metadata = { title: "Agency" };

export default async function AgencyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const agency = findAgency(id);
  if (!agency) notFound();

  return (
    <>
      <PageMeta title={agency.name} subtitle={`${agency.city}, ${agency.country} · ${agencyTier(agency)}`} />
      <AgencyDetail agency={agency} />
    </>
  );
}
