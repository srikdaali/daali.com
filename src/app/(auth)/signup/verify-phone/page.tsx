import type { Metadata } from "next";
import { Suspense } from "react";
import { PhoneForm } from "@/components/auth/PhoneForm";

export const metadata: Metadata = { title: "Enter your phone number" };

export default function Page() {
  return (
    <Suspense fallback={null}>
      <PhoneForm />
    </Suspense>
  );
}
