import type { Metadata } from "next";
import { Suspense } from "react";
import { DetailsForm } from "@/components/auth/DetailsForm";

export const metadata: Metadata = { title: "Create your account" };

export default function Page() {
  return (
    <Suspense fallback={null}>
      <DetailsForm />
    </Suspense>
  );
}
