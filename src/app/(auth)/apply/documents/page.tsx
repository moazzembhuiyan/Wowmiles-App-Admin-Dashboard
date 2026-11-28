import { DocumentsStep } from "@/features/vendor/apply/components/documents-step";
import { listCategories } from "@/features/vendor/apply/backend";
import { SUPPLIER_CATEGORIES } from "@/features/vendor/apply/data/application";
import { vendorPortal } from "@/features/vendor/apply/data/portal";

export const metadata = { title: `Apply: documents | ${vendorPortal.name}` };

export default async function ApplyDocumentsPage() {
  const categories = await listCategories().then((rows) => rows.map((c) => c.name), () => SUPPLIER_CATEGORIES);
  return <DocumentsStep categories={categories.length > 0 ? categories : SUPPLIER_CATEGORIES} />;
}
