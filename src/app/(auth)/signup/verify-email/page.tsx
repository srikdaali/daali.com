import type { Metadata } from "next";
import { Suspense } from "react";
import { OtpForm } from "@/components/auth/OtpForm";

export const metadata: Metadata = { title: "Verify your email" };

export default function Page() {
  return (
    <Suspense fallback={null}>
      <OtpForm channel="email" />
    </Suspense>
  );
}
