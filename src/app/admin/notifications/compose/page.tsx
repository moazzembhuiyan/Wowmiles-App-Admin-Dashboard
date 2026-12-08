import type { Metadata } from "next";
import { PageMeta } from "@/components/layout/page-meta";
import { ComposeForm } from "../_components/compose-form";

export const metadata: Metadata = { title: "New announcement" };

export default function ComposePage() {
  return (
    <>
      <PageMeta title="New announcement" subtitle="Who sees it, where it appears and when it goes" />
      <ComposeForm />
    </>
  );
}
