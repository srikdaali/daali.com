import type { Metadata } from "next";
import { Suspense } from "react";
import { OtpForm } from "@/components/auth/OtpForm";

export const metadata: Metadata = { title: "Verify your phone" };

export default function Page() {
  return (
    <Suspense fallback={null}>
      <OtpForm channel="phone" />
    </Suspense>
  );
}
