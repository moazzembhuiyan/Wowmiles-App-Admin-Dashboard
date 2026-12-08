"use client";

import { useGetApplyCategoriesQuery } from "@/redux/api/vendor/applyApi";
import { SUPPLIER_CATEGORIES } from "./application";
import { DocumentsStep } from "./documents-step";

/** Live supplier categories; the OLD fallback list is used until they load or when the call fails. */
export default function DocumentsStepContainer() {
  const { data } = useGetApplyCategoriesQuery();
  const names = data?.data.map((c) => c.name) ?? [];
  return <DocumentsStep categories={names.length > 0 ? names : SUPPLIER_CATEGORIES} />;
}
