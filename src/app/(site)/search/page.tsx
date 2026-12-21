import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchResults } from "@/components/search/SearchResults";

export const metadata: Metadata = { title: "Search results" };

export default function SearchPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: "60vh" }} />}>
      <SearchResults />
    </Suspense>
  );
}
