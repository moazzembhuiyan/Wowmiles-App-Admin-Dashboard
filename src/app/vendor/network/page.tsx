import type { Metadata } from "next";
import { PageMeta } from "@/components/layout/page-meta";
import { PageBody } from "@/components/ui";
import { NetworkList } from "@/features/vendor/network/components/network-list";

export const metadata: Metadata = { title: "Network" };

export default function NetworkPage() {
  return (
    <>
      <PageMeta title="Network" subtitle="The agencies selling you, and the ones who never have" />
      <PageBody>
        <NetworkList />
      </PageBody>
    </>
  );
}
