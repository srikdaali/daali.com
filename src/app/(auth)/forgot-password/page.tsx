import type { Metadata } from "next";
import { Suspense } from "react";
import { ForgotPassword } from "@/components/auth/Recovery";

export const metadata: Metadata = { title: "Reset your password" };

export default function Page() {
  return (
    <Suspense fallback={null}>
      <ForgotPassword />
    </Suspense>
  );
}
