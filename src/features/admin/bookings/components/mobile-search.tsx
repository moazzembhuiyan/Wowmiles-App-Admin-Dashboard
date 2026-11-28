"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui";
import { useGlobalSearch } from "@/components/layout/search-context";

/** Search box shown below md, where the top bar hides its own. Shares the global search state. */
export function MobileSearch({ placeholder, label }: { placeholder: string; label: string }) {
  const { search, setSearch } = useGlobalSearch();
  return (
    <div className="md:hidden">
      <Input
        icon={Search}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder={placeholder}
        aria-label={label}
      />
    </div>
  );
}
