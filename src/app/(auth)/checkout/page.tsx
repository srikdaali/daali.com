import type { Metadata } from "next";
import { Suspense } from "react";
import { Checkout } from "@/components/checkout/Checkout";

export const metadata: Metadata = { title: "Unlock this file" };

export default function CheckoutPage() {
  return (
    <main id="main">
      <Suspense fallback={null}>
        <Checkout />
      </Suspense>
    </main>
  );
}
