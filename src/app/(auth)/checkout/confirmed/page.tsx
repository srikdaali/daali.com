import type { Metadata } from "next";
import { Suspense } from "react";
import { Confirmation } from "@/components/checkout/Confirmation";

export const metadata: Metadata = { title: "Order confirmed" };

export default function ConfirmedPage() {
  return (
    <main id="main">
      <Suspense fallback={null}>
        <Confirmation />
      </Suspense>
    </main>
  );
}
