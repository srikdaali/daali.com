import "@/styles/site.css";
import { Suspense } from "react";
import { GlobalNav, GlobalNavFallback } from "@/components/GlobalNav";
import { SiteFooter } from "@/components/SiteFooter";

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Suspense fallback={<GlobalNavFallback />}>
        <GlobalNav />
      </Suspense>
      <main id="main">{children}</main>
      <SiteFooter />
    </>
  );
}
