import type { Metadata } from "next";
import CategoriesContainer from "../_components/CategoriesContainer";

export const metadata: Metadata = { title: "Supplier categories" };

export default function SettingsCategoriesPage() {
  return <CategoriesContainer />;
}
