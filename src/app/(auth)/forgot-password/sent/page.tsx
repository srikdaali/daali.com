import type { Metadata } from "next";
import { Suspense } from "react";
import { ResetSent } from "@/components/auth/Recovery";

export const metadata: Metadata = { title: "Check your email" };

export default function Page() {
  return (
    <Suspense fallback={null}>
      <ResetSent />
    </Suspense>
  );
}
